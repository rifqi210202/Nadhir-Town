"use client";
import { Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BayMarker } from "@/components/ui/bay-marker";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { ColorPicker } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { GameWindow } from "@/components/ui/game-window";
import { HudCounter } from "@/components/ui/hud-counter";
import { NeighborRow } from "@/components/ui/neighbor-row";
import { ProgressRow } from "@/components/ui/progress-row";
import { RaceControls } from "@/components/ui/race-controls";
import { ShopCard, type ShopState } from "@/components/ui/shop-card";
import { ToastProvider, useToast } from "@/components/ui/toast";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line-input py-6"><h2 className="wide mb-4 text-lg">{title}</h2>{children}</section>
);
const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>;
const Panel = ({ children }: { children: ReactNode }) => <div className="rounded-md bg-surface p-4">{children}</div>;

const cards: [string, string, number, "coins" | "credits", string, ShopState, string][] = [
  ["Toyota Veloz", "2022, 230 power", 3200, "coins", "#f1f2f2", { status: "available" }, "toyota-veloz-2022"],
  ["Mini Cooper", "1965, 180 power", 1200, "coins", "#a63a2b", { status: "available" }, "mini-cooper-1965"],
  ["Volkswagen Beetle", "1967, 150 power", 900, "coins", "#a9d8c0", { status: "owned" }, "vw-beetle-1967"],
  ["Toyota Corolla AE86", "1985, 290 power", 4800, "coins", "#f4f2ea", { status: "short", missing: 1350 }, "toyota-ae86"],
  ["Ford Mustang", "1967, 410 power", 18500, "coins", "#2f5d43", { status: "locked", level: 9 }, "ford-mustang-1967"],
  ["Nissan Skyline GT-R R34", "1999, 520 power", 45, "credits", "#2456a8", { status: "buying" }, "nissan-skyline-r34"],
  ["Toyota Hilux", "1988, 210 power", 2600, "coins", "#e8a317", { status: "available" }, "toyota-hilux-1988"],
];

// Isometric floor tiles, 2:1, the same angle the cars are rendered at.
const floor = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48"><path d="M0 24 48 0l48 24-48 24Z" fill="none" stroke="#aeb4a9"/></svg>')}")`;

const cardGrid = (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
    {cards.map(([name, detail, price, currency, paint, state, model]) => (
      <ShopCard key={name} {...{ name, detail, price, currency, state }} image={<CarSprite model={model} paint={paint} />} />
    ))}
  </div>
);

export function Gallery() {
  return <ToastProvider><Content /></ToastProvider>;
}

function Content() {
  const toast = useToast();
  const [open, setOpen] = useState<null | "shop" | "loading" | "error" | "paint">(null);
  const [paint, setPaint] = useState("#c0c4c8");
  const close = (o: boolean) => !o && setOpen(null);
  return (
    <main className="mx-auto max-w-[var(--l-page)] px-4 py-6 md:px-6">
      <h1 className="wide text-xl">Components</h1>
      <p className="mt-1 mb-6 text-muted">Real cars, drawn by us. Get licences from the makers before release.</p>

      <Section title="Cars">
        <div className="overflow-hidden rounded-md bg-scene-ground">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 p-4 sm:grid-cols-3 lg:grid-cols-7" style={{ backgroundImage: floor, backgroundSize: "96px 48px" }}>
            {cards.map(([name, , , , paint, , model]) => <CarSprite key={model} model={model} paint={paint} label={`${name}, showroom`} />)}
            {cards.map(([name, , , , paint, , model]) => <CarSprite key={model} model={model} paint={paint} view="front" label={`${name}, front`} />)}
            {cards.map(([name, , , , paint, , model]) => <CarSprite key={model} model={model} paint={paint} view="rear" flip label={`${name}, rear`} />)}
            {cards.map(([name, , , , paint, , model]) => <CarSprite key={model} model={model} paint={paint} view="side" label={`${name}, side`} />)}
          </div>
        </div>
      </Section>

      <Section title="Garage controls">
        <Row>
          <HudCounter kind="coins" value={12450} gain={40} /><HudCounter kind="credits" value={18} />
          <HudCounter kind="xp" value={340} max={600} /><HudCounter kind="fuel" value={12} max={12} /><HudCounter kind="fuel" value={1} max={12} low />
        </Row>
        <div className="mt-4 rounded-md bg-scene-ground p-6">
          <Row>
            <BayMarker bay="Bay 1" state={{ status: "idle" }} />
            <BayMarker bay="Bay 2" state={{ status: "working", job: "Wash", secondsLeft: 272, duration: 600 }} />
            <BayMarker bay="Bay 3" state={{ status: "ready", job: "Wash" }} />
            <BayMarker bay="Bay 4" state={{ status: "spoiled", job: "Wash" }} />
          </Row>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="space-y-3">
          <Row><Button>Start job</Button><Button variant="secondary">Move</Button><Button variant="ghost">Cancel</Button><Button variant="danger">Sell car</Button><Button confirm>Paint it</Button></Row>
          <Row><Button size="sm">Small</Button><Button size="lg">Large</Button><Button loading>Saving</Button><Button disabled>Disabled</Button></Row>
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Username" hint="3 to 20 letters, numbers or _" /><Field label="Username" defaultValue="rust bucket" error="Spaces aren't allowed" />
        </div>
      </Section>

      <Section title="Shop cards">{cardGrid}</Section>

      <Section title="Windows and messages">
        <Row>
          <Button variant="secondary" onClick={() => setOpen("shop")}>Tabs</Button><Button variant="secondary" onClick={() => setOpen("paint")}>Small with footer</Button>
          <Button variant="secondary" onClick={() => setOpen("loading")}>Loading</Button><Button variant="secondary" onClick={() => setOpen("error")}>Error</Button>
          <Button variant="secondary" onClick={() => toast({ tone: "reward", title: "Wash collected", detail: "40 coins and 10 XP" })}>Reward toast</Button>
          <Button variant="secondary" onClick={() => toast({ tone: "level", title: "Level 7", detail: "You can hire another worker" })}>Level toast</Button>
          <Button variant="secondary" onClick={() => toast({ tone: "error", title: "That didn't save", detail: "Nothing was charged. Try again." })}>Error toast</Button>
        </Row>
        <GameWindow open={open === "shop"} onOpenChange={close} title="Car shop" tabs={[
          { value: "all", label: "All", content: cardGrid },
          { value: "street", label: "Street", content: <EmptyState icon={Users} title="Nothing here yet">Cars you can buy show up here.</EmptyState> },
          { value: "classic", label: "Classic", content: "Classic" }, { value: "muscle", label: "Muscle", content: "Muscle" }, { value: "sport", label: "Sport", content: "Sport" },
        ]} />
        <GameWindow open={open === "paint"} onOpenChange={close} title="Paint" size="sm" footer={<><Price amount={500} currency="coins" /><Button confirm onClick={() => setOpen(null)}>Paint it</Button></>}>
          <div className="mx-auto mb-4 max-w-70"><CarSprite model="toyota-veloz-2022" paint={paint} label="Your car in the chosen paint" /></div>
          <ColorPicker value={paint} onChange={setPaint} />
        </GameWindow>
        <GameWindow open={open === "loading"} onOpenChange={close} title="Missions" size="sm" status="loading" />
        <GameWindow open={open === "error"} onOpenChange={close} title="Missions" size="sm" status="error" onRetry={() => setOpen("loading")} />
      </Section>

      <Section title="Race controls">
        <div className="grid gap-4 md:grid-cols-2">
          <RaceControls phase="wait" gear={1} rpm={0.2} shiftAt={0.8} speed={0} top={175} /><RaceControls phase="hold" gear={1} rpm={0.45} shiftAt={0.8} speed={18} top={324} bite={{ at: 0.46, half: 0.045 }} />
          <RaceControls phase="shift" gear={3} rpm={0.74} shiftAt={0.8} speed={128} top={175} call="Perfect" onAction={() => toast({ tone: "reward", title: "Shift pressed" })} /><RaceControls phase="early" gear={1} rpm={0.2} shiftAt={0.8} speed={0} top={95} call="Too early" />
        </div>
      </Section>

      <Section title="Rows and empty state">
        <div className="grid gap-4 md:grid-cols-2">
          <Panel><ul>
            <ProgressRow title="Collect 5 jobs" progress={3} target={5} status="active" reward={<Price amount={200} currency="coins" />} />
            <ProgressRow title="Paint a car" progress={1} target={1} status="claimable" reward={<Price amount={300} currency="coins" />} />
            <ProgressRow title="Win a race" progress={1} target={1} status="claimed" reward={<Price amount={1} currency="credits" />} />
          </ul></Panel>
          <Panel><ul>
            <NeighborRow name="torque_tess" level={14} actions={<><Button size="sm" variant="secondary">Visit</Button><Button size="sm">Race</Button></>} />
            <NeighborRow name="oilcan77" level={6} note="wants to be neighbors" actions={<><Button size="sm" variant="ghost">Decline</Button><Button size="sm">Accept</Button></>} />
            <NeighborRow name="marge_v" level={22} note="request sent" />
          </ul></Panel>
          <Panel><EmptyState icon={Users} title="No neighbors yet" action={<Button size="sm">Copy invite link</Button>}>Invite a friend to race them and fill seats on road trips.</EmptyState></Panel>
        </div>
      </Section>
    </main>
  );
}
