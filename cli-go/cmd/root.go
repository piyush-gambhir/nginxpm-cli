package cmd

import (
	"context"
	"fmt"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/spf13/cobra"
	"golang.org/x/term"

	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/access"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/audit"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/cert"
	cmdconfig "github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/config"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/dead"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/proxy"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/redirect"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/setting"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/stream"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/cmd/user"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/build"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/client"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/cmdutil"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/config"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/update"
)

var (
	flagOutput   string
	flagProfile  string
	flagURL      string
	flagEmail    string
	flagPassword string
	flagInsecure bool
	flagReadOnly bool
	flagNoInput  bool
	flagQuiet    bool
	flagVerbose  bool
)

var OutputFormat string

func Execute() error {
	if goos == "windows" {
		if exe, err := executablePath(); err == nil {
			update.RemoveLeftoverBinary(goos, exe)
		}
	}
	root := newRootCmd()
	defer exitOnPanic(root)
	if err := root.Execute(); err != nil {
		recordFailure(root, os.Args[1:], err)
		return err
	}
	return nil
}

func loadAndResolveConfig(cmd *cobra.Command) (*config.ResolvedConfig, *config.Config, error) {
	cfg, err := config.Load()
	if err != nil {
		return nil, nil, fmt.Errorf("loading config: %w", err)
	}

	profileName := flagProfile
	if profileName == "" {
		profileName = cfg.CurrentProfile
	}
	var profile *config.Profile
	if profileName != "" {
		p, ok := cfg.Profiles[profileName]
		if !ok && cmd.Name() != "login" {
			return nil, nil, fmt.Errorf("profile %q not found", profileName)
		}
		if ok {
			profile = &p
		}
	}

	output := flagOutput
	if output == "" {
		output = cfg.Defaults.Output
	}

	resolved := config.Resolve(flagURL, flagEmail, flagPassword, flagInsecure, cmd.Flags().Changed("insecure"), profile, cfg.Defaults)
	if output != "" {
		resolved.Output = output
	}

	return resolved, cfg, nil
}

func checkPermissions(cmd *cobra.Command, resolved *config.ResolvedConfig) error {
	effectiveReadOnly := resolved.ReadOnly
	if flagReadOnly {
		effectiveReadOnly = true
	}
	if effectiveReadOnly && cmd.Annotations != nil && cmd.Annotations["mutates"] == "true" {
		return fmt.Errorf("command '%s' is blocked in read-only mode; remove read_only from the profile or disable the read-only environment setting to permit writes", cmd.CommandPath())
	}
	return nil
}

func envFlagEnabled(name string) bool {
	v := strings.TrimSpace(os.Getenv(name))
	return strings.EqualFold(v, "true") || v == "1"
}

func createClient(ctx context.Context, f *cmdutil.Factory, resolved *config.ResolvedConfig) {
	f.Client = func() (*client.Client, error) {
		c, err := client.NewClientContext(ctx, resolved)
		if err != nil {
			return nil, err
		}
		if flagVerbose {
			c.EnableVerboseLogging(f.IOStreams.ErrOut)
		}
		return c, nil
	}
}

var (
	stderrIsTerminal = func() bool { return term.IsTerminal(int(os.Stderr.Fd())) }
	updateNoticeWait = time.Second
	backgroundChecks sync.WaitGroup
)

func skipUpdateCheck(cmd *cobra.Command) bool {
	top := cmd
	for top.HasParent() && top.Parent().HasParent() {
		top = top.Parent()
	}
	switch name := top.Name(); {
	case name == "update", name == "version", name == "completion", name == "help", name == "commands", strings.HasPrefix(name, "__complete"):
		return true
	}
	if flagQuiet {
		return true
	}
	return update.NotifierDisabled(build.Version, os.Getenv, stderrIsTerminal())
}

func newRootCmd() *cobra.Command {
	f := &cmdutil.Factory{
		IOStreams: cmdutil.DefaultIOStreams(),
	}

	var updateResult chan *update.UpdateInfo

	rootCmd := &cobra.Command{
		Use:   "nginxpm",
		Short: "Nginx Proxy Manager CLI - manage Nginx Proxy Manager from the command line",
		Long: `A command-line interface for managing Nginx Proxy Manager proxy hosts, redirections, streams, certificates, and more.

Full command reference (for agents/LLMs): https://projects.piyushgambhir.com/nginxpm-cli/llms.txt
Claude Code skill: https://github.com/piyush-gambhir/nginxpm-cli/blob/main/nginxpm/SKILL.md`,
		SilenceUsage:  true,
		SilenceErrors: true,
		PersistentPreRunE: func(cmd *cobra.Command, args []string) error {
			if envFlagEnabled("NGINXPM_NO_INPUT") {
				flagNoInput = true
			}
			if !cmd.Flags().Changed("quiet") {
				flagQuiet = envFlagEnabled("NGINXPM_QUIET")
			}
			if !cmd.Flags().Changed("verbose") {
				flagVerbose = envFlagEnabled("NGINXPM_VERBOSE")
			}
			f.NoInput = flagNoInput
			f.Quiet = flagQuiet
			f.Verbose = flagVerbose

			cmdName := cmd.Name()
			if !skipUpdateCheck(cmd) {
				result := make(chan *update.UpdateInfo, 1)
				updateResult = result
				if info, fresh := update.CachedResult(build.Version, config.ConfigDir()); fresh {
					result <- info
				} else {
					backgroundChecks.Add(1)
					go func(version, configDir string) {
						defer backgroundChecks.Done()
						result <- update.CheckForUpdate(version, configDir)
					}(build.Version, config.ConfigDir())
				}
			}

			if cmdName == "version" || cmdName == "completion" || cmdName == "help" || cmdName == "update" {
				return nil
			}
			if cmd.Parent() != nil && cmd.Parent().Name() == "config" {
				return nil
			}
			if cmd.Annotations["no-client"] == "true" {
				// needs no login and no valid config (report-bug)
				OutputFormat = flagOutput
				if resolved, _, err := loadAndResolveConfig(cmd); err == nil {
					OutputFormat = resolved.Output
				}
				return nil
			}

			resolved, cfg, err := loadAndResolveConfig(cmd)
			if err != nil {
				return err
			}

			OutputFormat = resolved.Output

			f.Resolved = resolved
			if err := checkPermissions(cmd, resolved); err != nil {
				return err
			}

			f.Config = func() (*config.Config, error) {
				return cfg, nil
			}

			if cmdName == "login" || cmdName == "status" {
				return nil
			}

			createClient(cmd.Context(), f, resolved)

			return nil
		},
		PersistentPostRun: func(cmd *cobra.Command, args []string) {
			if updateResult == nil {
				return
			}
			var info *update.UpdateInfo
			select {
			case info = <-updateResult:
			default:
				select {
				case info = <-updateResult:
				case <-time.After(updateNoticeWait):
				}
			}
			if info != nil && info.Available {
				exe, err := executablePath()
				update.Notify(cmd.ErrOrStderr(), info, config.ConfigDir(), err == nil && isGoInstall(exe))
			}
		},
	}

	rootCmd.PersistentFlags().StringVarP(&flagOutput, "output", "o", "", "Output format: table, json, yaml")
	rootCmd.PersistentFlags().StringVar(&flagProfile, "profile", "", "Configuration profile to use")
	rootCmd.PersistentFlags().StringVar(&flagURL, "url", "", "Nginx Proxy Manager URL")
	rootCmd.PersistentFlags().StringVar(&flagEmail, "email", "", "Email for authentication")
	rootCmd.PersistentFlags().StringVarP(&flagPassword, "password", "p", "", "Password for authentication")
	rootCmd.PersistentFlags().BoolVarP(&flagInsecure, "insecure", "k", false, "Skip TLS certificate verification")
	rootCmd.PersistentFlags().BoolVar(&flagReadOnly, "read-only", false, "Block write operations (safety mode for agents)")
	rootCmd.PersistentFlags().BoolVar(&flagNoInput, "no-input", false, "Disable all interactive prompts (for CI/agent use)")
	rootCmd.PersistentFlags().BoolVarP(&flagQuiet, "quiet", "q", false, "Suppress informational output")
	rootCmd.PersistentFlags().BoolVarP(&flagVerbose, "verbose", "v", false, "Enable verbose HTTP logging")

	rootCmd.AddCommand(newReportBugCmd(f))
	rootCmd.AddCommand(newVersionCmd())
	rootCmd.AddCommand(newUpdateCmd())
	rootCmd.AddCommand(newLoginCmd(f))
	rootCmd.AddCommand(newCompletionCmd())
	rootCmd.AddCommand(newCommandsCmd())
	rootCmd.AddCommand(newStatusCmd(f))
	rootCmd.AddCommand(cmdconfig.NewCmdConfig(f))
	rootCmd.AddCommand(proxy.NewCmdProxy(f))
	rootCmd.AddCommand(redirect.NewCmdRedirect(f))
	rootCmd.AddCommand(stream.NewCmdStream(f))
	rootCmd.AddCommand(dead.NewCmdDead(f))
	rootCmd.AddCommand(cert.NewCmdCert(f))
	rootCmd.AddCommand(access.NewCmdAccess(f))
	rootCmd.AddCommand(user.NewCmdUser(f))
	rootCmd.AddCommand(audit.NewCmdAudit(f))
	rootCmd.AddCommand(setting.NewCmdSetting(f))

	return rootCmd
}
