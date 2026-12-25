import { CohortTable } from "@/components/dashlet/cohort-table";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-2xl"
      title="Who keeps coming back"
      hint="Share still active each month"
    >
      <CohortTable
        label="Members still active, by month joined"
        cohorts={[
          { label: "Aug", size: 420, kept: [100, 71, 60, 54, 51] },
          { label: "Sep", size: 510, kept: [100, 74, 65, 59] },
          { label: "Oct", size: 488, kept: [100, 78, 69] },
          { label: "Nov", size: 604, kept: [100, 81] },
          { label: "Dec", size: 655, kept: [100] },
        ]}
      />
    </Panel>
  );
}
