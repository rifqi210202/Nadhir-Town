import "./src/platform/crypto";   // harus paling atas: aturan game memakai crypto
import { registerRootComponent } from "expo";
import App from "./src/App";

registerRootComponent(App);
