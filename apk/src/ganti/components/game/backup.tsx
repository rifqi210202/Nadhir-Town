import { BackupButton as Original } from "asli:@/components/game/backup";
import { AccountTools } from "../../layar/akun";
export { RestoreButton } from "asli:@/components/game/backup";
export function BackupButton() { return <><Original /><AccountTools /></>; }
