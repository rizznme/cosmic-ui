import { useState } from "react";
import { Animate, animatePresets, type AnimatePreset } from "@/components/ui/animate";
import { Button } from "@/components/ui/button";
import { MenuRoot, MenuTrigger, MenuContent, MenuItem } from "@/components/ui/menu";
import { FilePenLine, CopySlash, Eraser, PenLine } from "lucide-react";

function AnimateDemo() {
  const [run, setRun] = useState(0);
  const [show, setShow] = useState(true);
  const [picked, setPicked] = useState<AnimatePreset>("glitch");

  return (
    <div className="flex flex-col md:flex-row items-center gap-12">
      <div key={run} className="grid grid-cols-3 gap-x-6 gap-y-5">
        {animatePresets.map((preset, i) => (
          <button
            key={preset}
            type="button"
            aria-pressed={picked === preset}
            onClick={() => setPicked(preset)}
            className="group flex flex-col items-center gap-3 w-28 cursor-pointer"
          >
            <Animate as="span" preset={preset} show={show} delay={i * 70} className="block size-10 bg-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-foreground/60 group-hover:text-foreground group-aria-pressed:text-primary">
              {preset}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 w-56">
        <MenuRoot>
          <MenuTrigger className="w-full">
            <PenLine className="size-4 me-2.5" /> Open with {picked}
          </MenuTrigger>
          <MenuContent animation={picked}>
            <MenuItem value="edit">
              <FilePenLine className="size-4 me-2.5" /> Edit
            </MenuItem>
            <MenuItem value="duplicate">
              <CopySlash className="size-4 me-2.5" /> Duplicate
            </MenuItem>
            <MenuItem value="delete">
              <Eraser className="size-4 me-2.5" /> Delete
            </MenuItem>
          </MenuContent>
        </MenuRoot>
        <div className="flex gap-3">
          <Button shape="simple" className="flex-1" onClick={() => setShow((s) => !s)}>
            {show ? "Hide" : "Show"}
          </Button>
          <Button
            shape="simple"
            className="flex-1"
            onClick={() => {
              setShow(true);
              setRun((n) => n + 1);
            }}
          >
            Replay
          </Button>
        </div>
      </div>
    </div>
  );
}

export { AnimateDemo };
