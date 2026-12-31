let out = () => {}; export const onLeave = (f: () => void) => { out = f; }; export const leave = () => out();
