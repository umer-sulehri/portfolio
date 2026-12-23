import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { Urdu } from "./Urdu";

export function SectionHead({ urdu, title, note, aside, id }: { urdu: string; title: ReactNode; note?: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <Reveal className="ss-head">
      <div>
        <h2 className="ss-h2" id={id}>
          {title}
        </h2>
        {note ? <p>{note}</p> : null}
        {aside ? <div className="ss-head-aside">{aside}</div> : null}
      </div>
      <Urdu className="ss-head-urdu">{urdu}</Urdu>
    </Reveal>
  );
}
