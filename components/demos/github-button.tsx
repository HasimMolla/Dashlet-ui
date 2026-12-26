import { GitHubButton } from "@/components/dashlet/github-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GitHubButton href="https://github.com/HasimMolla/Dashlet-ui" />
      <GitHubButton href="https://github.com/HasimMolla/Dashlet-ui" stars={12840} size="lg" />
      <GitHubButton href="https://github.com/HasimMolla/Dashlet-ui" stars={318} size="sm">
        Star
      </GitHubButton>
    </div>
  );
}
