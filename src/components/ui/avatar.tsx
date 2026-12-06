import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as avatarMachine from "@zag-js/avatar";

const AvatarContext = createContext<ReturnType<typeof avatarMachine.connect> | null>(
  null
);

function useAvatarContext() {
  const api = useContext(AvatarContext);
  if (!api) throw new Error("Avatar parts must be used within <AvatarRoot>");
  return api;
}

function AvatarRoot({
  children,
  className,
  ...rest
}: React.PropsWithChildren<Partial<avatarMachine.Props> & { className?: string }>) {
  const service = useMachine(avatarMachine.machine, { id: useId(), ...rest });
  const api = avatarMachine.connect(service, normalizeProps);

  return (
    <AvatarContext.Provider value={api}>
      <span
        {...api.getRootProps()}
        data-slot="avatar"
        className={twMerge([
          "relative isolate inline-flex size-[var(--avatar-size,2.5rem)] text-[length:var(--avatar-text-size,inherit)] leading-[var(--avatar-line-height,inherit)] items-center justify-center overflow-hidden [--color-frame-1-stroke:var(--avatar-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--avatar-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
          className,
        ])}
      >
        <Frame
          className="-z-10"
          paths={presetFrames["avatar"] ?? parsePaths(
            '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
          )}
        />
        {children}
      </span>
    </AvatarContext.Provider>
  );
}

function AvatarImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const api = useAvatarContext();

  return (
    <img
      {...api.getImageProps()}
      src={src}
      alt={alt}
      className={twMerge(["size-full object-cover", className])}
    />
  );
}

function AvatarFallback({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useAvatarContext();

  return (
    <span
      {...api.getFallbackProps()}
      className={twMerge(["font-medium", className])}
    >
      {children}
    </span>
  );
}

export { AvatarRoot, AvatarImage, AvatarFallback };
