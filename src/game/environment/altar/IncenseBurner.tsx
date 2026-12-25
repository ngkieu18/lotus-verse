import { useContext } from "react";
import { altarDisplay } from "@/game/config/altar";
import { IncenseContext } from "@/features/temple/incense/IncenseContext";
import { RitualModel } from "./RitualModels";
import { IncenseSmoke } from "./IncenseSmoke";

export function IncenseBurner() {
  const { phase } = useContext(IncenseContext);
  return (
    <>
      <RitualModel model="incenseBurner" config={altarDisplay.ritualProps.incenseBurner} />
      {phase === "lit" && <IncenseSmoke />}
    </>
  );
}
