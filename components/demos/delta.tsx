import { Delta } from "@/components/dashlet/delta";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8 text-[13px]">
      <span>
        Sales <Delta value={12.4} />
      </span>
      <span>
        Customers lost <Delta value={3.1} good="down" />
      </span>
      <span>
        Waiting time <Delta value={-8} good="down" suffix=" min" digits={0} />
      </span>
      <span>
        Orders <Delta value={0} />
      </span>
    </div>
  );
}
