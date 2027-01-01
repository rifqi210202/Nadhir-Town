// What each petrol car is known for, in the words of ev.js: its real length and height in meters, its lamps, its mouth, its tail lamps, and extras. The words for a petrol mouth are drawn in gas-face.js.
// Extras: those of ev.js, and g a long hood with the cabin far back, u a cabin that stands upright, b a black roof, e two pipes, E four pipes, m pipes in the middle, W a wing on the tail, T a wagon.
export const gasLooks = Object.fromEntries(`toyota-agya 3.76 1.50 slant hex bar;toyota-calya 4.07 1.60 slant bars upright;toyota-avanza 4.40 1.67 slim bars wing;toyota-rush 4.44 1.71 slant hex wing ks;toyota-raize 4.03 1.64 slant hex bar k;toyota-innova-zenix 4.76 1.80 slim hexbar wing k;toyota-camry 4.92 1.45 slant low arrow fe;toyota-corolla-altis 4.63 1.44 slim hex slimtail;toyota-land-cruiser-fj 4.58 1.96 round strip box qksu
daihatsu-ayla 3.76 1.50 eye bars box;daihatsu-sigra 4.07 1.60 eye bars upright;daihatsu-xenia 4.40 1.67 slim chrome wing;daihatsu-terios 4.44 1.71 slant bars wing ks;daihatsu-sirion 3.70 1.53 eye bars box;daihatsu-rocky 4.03 1.64 slant grid bar k
honda-br-v 4.49 1.65 slim wingbar wing k;honda-civic 4.68 1.42 slim wingbar slimtail fe
suzuki-s-presso 3.57 1.56 box strip box k;suzuki-ignis 3.70 1.60 eye strip box kr;suzuki-ertiga 4.40 1.69 slant bars upright;suzuki-xl7 4.45 1.71 slant hexbar upright kr
mitsubishi-xpander 4.60 1.75 split shieldx wing k;mitsubishi-destinator 4.68 1.78 split shieldx tee kqr
nissan-magnite 3.99 1.57 slim vee wing kr;mazda-cx-30 4.40 1.54 slim shield round kfe;mazda-cx-5 4.69 1.69 slim shield round ke;subaru-forester 4.66 1.73 eye hexbar tee krq
hyundai-stargazer 4.46 1.69 line hex tee;hyundai-stargazer-x 4.50 1.71 line hexbar tee kr;hyundai-cartenz 4.46 1.69 line grid tee k;hyundai-creta 4.32 1.65 split grid upright kr;hyundai-venue 4.04 1.62 split bars box kq;hyundai-tucson 4.64 1.67 wing parametric fang f;hyundai-santa-fe 4.83 1.78 hbar hex low qkr;hyundai-palisade 5.00 1.75 upright grid upright qkr;hyundai-staria 5.25 1.99 line grid upright
kia-sonet 4.12 1.64 wing tiger bar kr;kia-carens 4.54 1.71 wing tiger tee k;kia-seltos 4.37 1.65 wing tiger bar kr;kia-carnival 5.16 1.78 upright tiger bar
wuling-alvez 4.35 1.61 split hex bar k;wuling-confero 4.53 1.73 slant bars upright;wuling-confero-s 4.53 1.73 slant chrome upright;wuling-cortez 4.78 1.76 slim chrome wing;wuling-cortez-s 4.78 1.76 slim hex wing;wuling-formo-s 4.41 1.80 eye strip box q
mg-zs 4.32 1.65 eye hex wing k;mg-5-gt 4.68 1.47 slant shark bar f;mg-hs 4.61 1.66 slant hex wing ke
chery-tiggo-cross 4.35 1.63 slim diamondmesh bar kr;chery-tiggo-7-pro 4.50 1.71 slim diamondmesh bar r;chery-tiggo-8 4.70 1.71 slant hexbar bar r;chery-tiggo-8-pro 4.72 1.71 slant grid bar re;chery-tiggo-8-pro-max 4.72 1.71 slant diamondmesh bar rE;chery-c5 4.40 1.59 split diamondmesh bar kf;chery-omoda-5-gt 4.42 1.59 split grid bar kfe
jaecoo-j8-ardis 4.82 1.71 upright cascade bar e;jetour-dashing 4.59 1.69 slim shark bar fe;jetour-x70-plus 4.72 1.70 slant chrome bar r;jetour-t1 4.71 1.84 box strip box qkr;jetour-t2 4.79 1.88 box strip box qkrs
geely-coolray 4.33 1.61 slant hexbar wing fE;geely-okavango 4.84 1.81 slant grid bar r;baic-bj40-plus 4.65 1.87 round slots box qksu;baic-x55-ii 4.62 1.68 split shark bar fe;dfsk-supercab 4.44 1.90 box strip box;dfsk-gelora 4.50 2.00 eye strip box
bmw-seri-3 4.71 1.44 angel kidney wing e;bmw-seri-5 5.06 1.52 angel kidney slimtail e;bmw-218i-gran-coupe 4.53 1.42 angel kidney wing f;bmw-m2 4.58 1.40 angel kidneym wing gE2;bmw-m2-cs 4.59 1.40 angel kidneym wing gEbW2;bmw-m3-competition-touring 4.80 1.44 angel kidneym wing ETb
mercedes-benz-a-class-sedan 4.55 1.45 slant star slimtail;mercedes-benz-c-class 4.75 1.44 slant star slimtail e;mercedes-benz-e-class 4.95 1.47 slant starwide slimtail e;mercedes-benz-glc-200 4.72 1.64 slant star slimtail ke
mini-cooper-3-door 3.88 1.43 round octagon flag 2b;mini-cooper-5-door 4.04 1.46 round octagon flag w;mini-cooper-cabrio 3.88 1.42 round octagon flag 2bo;mini-countryman 4.45 1.66 octo octagon upright kbq
audi-q5 4.72 1.66 slant frame bar e;audi-q5-sportback 4.72 1.64 slant frame bar fe;volkswagen-t-cross 4.11 1.58 eye strip bar kr;volkswagen-tiguan 4.54 1.66 slant strip bar re
citroen-c3 3.98 1.60 split chevron box kb;citroen-c3-aircross 4.32 1.67 split chevron box kr;citroen-c5-aircross 4.50 1.67 split chevron pixel k;citroen-basalt 4.35 1.59 split chevron box kf
renault-kwid 3.73 1.49 split rhombus box k;renault-triber 3.99 1.64 slant rhombus wing k;renault-kiger 3.99 1.61 split rhombus arrow kfr
land-rover-defender 4.76 1.97 round strip duo qksuw
porsche-911-carrera-s 4.52 1.30 eye smooth bar gfe2;porsche-cayenne 4.93 1.70 quad low bar fkE;porsche-panamera 5.05 1.42 quad low bar fE;maserati-grecale 4.85 1.67 slant trident arrow fE;maserati-granturismo 4.96 1.35 slant trident arrow gE2;maserati-mcpura 4.67 1.21 slant trident slimtail em2
bentley-bentayga 5.13 1.74 duoround mesh oval e;bentley-continental-gt 4.85 1.40 duoround mesh oval ge2;bentley-flying-spur 5.32 1.48 duoround mesh box ge
lamborghini-urus 5.12 1.64 ypsilon shark arrow fE;lamborghini-huracan 4.57 1.17 ypsilon shark ytail mb2;lamborghini-revuelto 4.95 1.16 ypsilon shark ytail mWb2
mclaren-gts 4.68 1.21 socket sockets loop e2;mclaren-artura 4.54 1.19 socket sockets loop m2;mclaren-750s 4.57 1.20 socket sockets loop mW2
aston-martin-vantage 4.50 1.28 slant aston loop gE2;aston-martin-dbx707 5.04 1.68 slant aston loop fE;aston-martin-db12 4.73 1.30 slant aston loop ge2
ford-mustang-2-3-ecoboost-fastback 4.81 1.40 split pony triple gE2;jeep-compass 4.40 1.64 slim slots bar kr;jeep-wrangler 4.33 1.84 round slots box qksu;jeep-gladiator 5.54 1.86 round slots box qku
ferrari-12cilindri 4.73 1.29 visor eggcrate bladetail gE2b;ferrari-roma 4.66 1.30 cee bodymesh quadbar gE2f;ferrari-296-gtb 4.57 1.19 tear midnose quadbar m2;ferrari-sf90-stradale 4.71 1.19 cee winglets quadsq mb2
porsche-911-carrera 4.54 1.30 pearl smooth bar fe2;porsche-911-carrera-gts-t-hybrid 4.55 1.29 pearl flaps bar fmb2;porsche-911-gt3 4.57 1.28 pearl cupnose bar fmW2;porsche-718-cayman 4.38 1.30 pearl sidevents slimtail fm2;porsche-macan 4.68 1.62 quad low wing fkE
lamborghini-urus-se 5.12 1.64 hexeye shark ytail fEb;toyota-gr-yaris 4.00 1.46 slant gazoo bar e2b;toyota-gr-supra 4.38 1.29 tear trio boomerang gfe2;toyota-gr86 4.27 1.31 slant hexlow arrow ge2;toyota-gr-corolla 4.41 1.48 split gazoowide bar mbk
bmw-m3-competition 4.79 1.43 mslim kidneym wing Eb;bmw-m4-competition 4.79 1.39 mslim kidneym slimtail gE2b`
  .split(/[;\n]/).map((x) => { const [id, length, tall, lamp, mouth, tail, more = ""] = x.split(" "); return [id, { length: +length, tall: +tall, lamp, mouth, tail, more, gas: true }]; }));
/** Shapes that no electric car has. */
export const gasShapes = {
  // The engine sits behind the seats, so the cabin stands far forward over a short nose.
  x: { way: "low", length: 4.6, tall: 1.03, wheels: [-1.3, 1.38], half: 0.95, corner: 0.16, round: 0.56, flare: 0.09, sill: 0.12, rim: 4, lip: "deck",
    top: [[-1, 0.94], [-0.78, 1.0], [-0.46, 0.96], [0.1, 0.87], [0.52, 0.81], [0.77, 0.71], [1, 0.53]], belt: 0.83, tumble: 0.69, roof: [[-0.8, 1.0], [-0.36, 1.14], [-0.13, 1.19], [0.06, 1.17], [0.2, 1.08], [0.58, 0.82]], glass: [-0.25, 0.14], pillars: [-0.1] },
  // Two rows of seats and an open bed.
  p: { way: "big", length: 5.0, tall: 0.96, squash: 0.62, wheels: [-1.5, 1.62], half: 0.88, corner: 0.09, round: 0.4, flare: 0.06, sill: 0.24, rim: 1, bed: [-0.92, -0.34],
    top: [[-1, 1.08], [-0.2, 1.08], [0.4, 1.09], [0.75, 1.06], [1, 0.98]], belt: 1.07, tumble: 0.93, roof: [[-0.31, 1.09], [-0.29, 1.55], [-0.24, 1.7], [0.1, 1.74], [0.22, 1.68], [0.4, 1.12]], glass: [-0.24, 0.2], pillars: [-0.02] },
  // The driver sits almost on the front wheels, and the rest is bed.
  k: { way: "small", length: 4.4, tall: 0.92, squash: 0.66, wheels: [-1.15, 1.3], half: 0.82, corner: 0.09, round: 0.42, flare: 0, sill: 0.22, rim: 0, bed: [-0.94, 0.06],
    top: [[-1, 1.04], [0.5, 1.04], [0.82, 1.02], [1, 0.92]], belt: 1.02, tumble: 0.92, roof: [[0.1, 1.05], [0.12, 1.6], [0.17, 1.78], [0.48, 1.8], [0.58, 1.7], [0.87, 1.02]], glass: [0.18, 0.57], pillars: [] },
};
