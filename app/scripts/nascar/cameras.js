/** Where the camera of the race is: behind you, further up, and on the hood. */
export const cameras = [{ near: 7.4, tall: 3.15, ahead: 8, look: 0.9, fov: 52 }, { near: 11.5, tall: 6.6, ahead: 11, look: 0.4, fov: 50 }, { near: -0.55, tall: 1.5, ahead: 12, look: 0.95, fov: 62 }];
/** For a formula car the last one is the little camera over the helmet, so you see your own nose, halo and front wheels. */
export const f1Cameras = [{ near: 6.6, tall: 2.75, ahead: 8, look: 0.8, fov: 54 }, { near: 11, tall: 6.4, ahead: 11, look: 0.4, fov: 50 }, { near: 0.12, tall: 1.72, ahead: 9, look: -0.25, fov: 68, own: true }];
/** Where the people of the pits stand: along the car and to its side. */
export const crewAt = [[1.1, 1.75], [-1.1, 1.75], [1.1, -1.75], [-1.1, -1.75]], f1CrewAt = [[1.75, 1.7], [0.7, 1.95], [-0.8, 1.95], [-1.85, 1.75], [1.75, -1.7], [0.7, -1.95], [-0.8, -1.95], [-1.85, -1.75], [2.75, 0.5]];
