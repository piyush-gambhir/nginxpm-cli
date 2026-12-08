package cmd

import (
	"errors"
	"fmt"
	"os"
	"regexp"
	"runtime/debug"
	"slices"
	"strings"
	"time"

	"github.com/spf13/cobra"
	"github.com/spf13/pflag"

	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/build"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/cmdutil"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/config"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/output"
	"github.com/piyush-gambhir/nginxpm-cli/cli-go/internal/report"
)

// reportRepo receives bug reports.
const reportRepo = "piyush-gambhir/nginxpm-cli"

// recentFailure is how old the last failure may be and still be attached by default.
const recentFailure = 15 * time.Minute

func reportConfig() report.Config {
	return report.Config{
		App:     "nginxpm",
		Repo:    reportRepo,
		Dir:     config.ConfigDir(),
		Version: build.Version,
		Commit:  build.Commit,
		Auth:    reportAuthType(),
		// Nginx Proxy Manager is self-hosted: every server host is private, so only GitHub is kept.
		AllowedHosts: []string{"github.com"},
	}
}

// reportAuthType names the auth method in use (never a credential).
func reportAuthType() string {
	var profile *config.Profile
	if cfg, err := config.Load(); err == nil {
		name := flagProfile
		if name == "" {
			name = cfg.CurrentProfile
		}
		if p, ok := cfg.Profiles[name]; ok {
			profile = &p
		}
	}
	rc := config.Resolve(flagURL, flagEmail, flagPassword, flagInsecure, false, profile, config.Defaults{})
	if rc.Email != "" && rc.Password != "" {
		return "password"
	}
	return ""
}

func newReportBugCmd(f *cmdutil.Factory) *cobra.Command {
	var title, desc string
	var noLast, last, dryRun bool
	c := &cobra.Command{
		Use:     "report-bug",
		Aliases: []string{"bug", "report"},
		Short:   "Report a bug in this CLI to its maintainers (scrubbed GitHub issue)",
		Long: `Report a bug in this CLI as a GitHub issue on ` + reportRepo + `.

Use it when the CLI itself misbehaves: a crash, wrong or missing output, a
confusing error, a flag that does not work, or a missing feature you needed.
Not for login problems, typos, permission errors or Nginx Proxy Manager server errors.

The last failed nginxpm command (if it failed in the last 15 minutes) is
attached automatically. Everything is scrubbed before it leaves your machine:
the command keeps only its words and flag names, and tokens, emails, URLs,
hosts, domain names, IPs, ids and quoted text are removed from the error and
from your title and description, as are the values you typed if the server
echoes them back. The report includes the CLI version, OS and auth method,
never your server URL, account or domain names.

Reports are public. To turn reporting off, set NO_BUG_REPORTS=1 (every CLI by
this author) or NGINXPM_NO_BUG_REPORTS=1 (this one): nothing is recorded and
report-bug refuses to file.

Filed with the GitHub CLI (gh) when it is installed and signed in; an open
report with the same title gets a comment instead of a duplicate. Without gh,
a prefilled link to open the issue is printed. At most 5 reports a day.

Needs no login and works under --read-only.`,
		Example: `  nginxpm report-bug -t "proxy update drops --ssl-forced" -d "Ran proxy update 5 --ssl-forced; the host still allows HTTP"
  nginxpm report-bug -t "crash on cert list" --dry-run`,
		Args:        cobra.NoArgs,
		Annotations: map[string]string{"no-client": "true"},
		RunE: func(cmd *cobra.Command, args []string) error {
			rc := reportConfig()
			r := report.Report{Title: scrubDomains(title), Description: scrubDomains(desc)}
			if !noLast {
				f, err := report.LastFailure(rc)
				switch {
				case err == nil && (last || failedRecently(f.At)):
					r.Failure = f
				case last:
					return err
				}
			}
			machine := OutputFormat == string(output.FormatJSON) || OutputFormat == string(output.FormatYAML)
			render := func(data any) error {
				return output.Print(cmd.OutOrStdout(), OutputFormat, data, nil)
			}
			if dryRun {
				t, body := report.Preview(rc, r)
				if machine {
					return render(map[string]any{"title": t, "body": body, "repo": rc.Repo})
				}
				fmt.Fprintf(cmd.OutOrStdout(), "Title: %s\n\n%s", t, body)
				return nil
			}
			res, err := report.Submit(rc, r)
			if err != nil {
				return err
			}
			info := func(format string, a ...any) {
				if !f.Quiet {
					fmt.Fprintf(cmd.ErrOrStderr(), format+"\n", a...)
				}
			}
			switch res.Action {
			case "created":
				info("Filed %s", res.URL)
			case "commented":
				info("An open report has the same title; added this occurrence to %s", res.URL)
			default:
				info("GitHub CLI (gh) is not available or not signed in. Open this link to file the report:")
			}
			if machine {
				return render(res)
			}
			fmt.Fprintln(cmd.OutOrStdout(), res.URL)
			return nil
		},
	}
	c.Flags().StringVarP(&title, "title", "t", "", "One line: what broke (required)")
	c.Flags().StringVarP(&desc, "description", "d", "", "What you ran, what you expected, what happened instead")
	c.Flags().BoolVar(&last, "last", false, "Attach the last failed command even if it is older than 15 minutes")
	c.Flags().BoolVar(&noLast, "no-last", false, "Do not attach the last failed command")
	c.Flags().BoolVar(&dryRun, "dry-run", false, "Show the report without filing it")
	c.MarkFlagsMutuallyExclusive("last", "no-last")
	return c
}

func failedRecently(at string) bool {
	t, err := time.Parse(time.RFC3339, at)
	return err == nil && time.Since(t) < recentFailure
}

// maskedCommandLine renders args with every value replaced, for bug reports,
// and returns the values so they can be removed from the error text too.
func maskedCommandLine(root *cobra.Command, args []string) (string, []string) {
	cur := root
	isCommand := func(word string, _ int) bool {
		for _, c := range cur.Commands() {
			if c.Name() == word || slices.Contains(c.Aliases, word) {
				cur = c
				return true
			}
		}
		return false
	}
	takesValue := func(name string) bool {
		for c := cur; c != nil; c = c.Parent() {
			for _, fs := range []*pflag.FlagSet{c.Flags(), c.PersistentFlags()} {
				var f *pflag.Flag
				if len(name) == 1 {
					f = fs.ShorthandLookup(name)
				} else {
					f = fs.Lookup(name)
				}
				if f != nil {
					return f.NoOptDefVal == ""
				}
			}
		}
		return false
	}
	return report.MaskArgsValues("nginxpm", args, isCommand, takesValue)
}

// recordFailure keeps a scrubbed copy of a failed command for report-bug.
func recordFailure(root *cobra.Command, args []string, err error) {
	if len(args) > 0 && (args[0] == "report-bug" || args[0] == "bug" || args[0] == "report") {
		return
	}
	rc := reportConfig()
	masked, values := maskedCommandLine(root, args)
	rc.Values = values
	report.RecordFailure(rc, masked, errors.New(scrubDomains(err.Error())))
}

var (
	reDomain = regexp.MustCompile(`(?i)(^|[^a-z0-9.@/_-])((?:\*\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})\b`)
	// file names that look like domains but are not
	reFileName = regexp.MustCompile(`(?i)\.(?:go|ya?ml|json|md|txt|sh|conf|log)$`)
)

// scrubDomains removes domain names of any TLD: proxy, redirect and
// certificate hosts are the user's domains, and report.Scrub only knows
// common TLDs. URLs and github.com are left for report.Scrub.
func scrubDomains(s string) string {
	return reDomain.ReplaceAllStringFunc(s, func(m string) string {
		sub := reDomain.FindStringSubmatch(m)
		host := strings.ToLower(sub[2])
		if host == "github.com" || strings.HasSuffix(host, ".github.com") || reFileName.MatchString(host) {
			return m
		}
		return sub[1] + "<host>"
	})
}

// exitOnPanic records a crash for report-bug and tells the user how to report it.
func exitOnPanic(root *cobra.Command) {
	if r := recover(); r != nil {
		err := fmt.Errorf("panic: %v\n%s", r, debug.Stack())
		recordFailure(root, os.Args[1:], err)
		fmt.Fprintf(os.Stderr, "nginxpm crashed: %v\n", r)
		if off, _ := report.Disabled("nginxpm"); !off {
			fmt.Fprintf(os.Stderr, "This is a bug. Report it (details are scrubbed first):\n  nginxpm report-bug -t \"crash: <what you ran>\"\n")
		}
		os.Exit(2)
	}
}
