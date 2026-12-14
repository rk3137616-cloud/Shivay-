import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ProductItem } from '../data/catalog';
import {
  createMonitorScreenTexture,
  createProductLabelTexture,
  getProductPalette,
  ProductPalette,
} from './proceduralTextures';

export interface ExplodableTarget {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodePos: THREE.Vector3;
  baseRot?: THREE.Euler;
  explodeRot?: THREE.Euler;
}

export interface BuiltProductModel {
  root: THREE.Group;
  explodables: ExplodableTarget[];
  dispose: () => void;
}

interface BuildContext {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  explodables: ExplodableTarget[];
  isSoftwareGl: boolean;
  maxAnisotropy: number;
}

function trackGeo<T extends THREE.BufferGeometry>(ctx: BuildContext, geo: T): T {
  ctx.geometries.push(geo);
  return geo;
}

function trackMat<T extends THREE.Material>(ctx: BuildContext, mat: T): T {
  ctx.materials.push(mat);
  return mat;
}

function trackTex<T extends THREE.Texture>(ctx: BuildContext, tex: T): T {
  ctx.textures.push(tex);
  return tex;
}

function registerExplodable(
  ctx: BuildContext,
  object: THREE.Object3D,
  dx: number,
  dy: number,
  dz: number,
  rx = 0,
  ry = 0,
  rz = 0
) {
  const basePos = object.position.clone();
  const explodePos = new THREE.Vector3(basePos.x + dx, basePos.y + dy, basePos.z + dz);
  const baseRot = object.rotation.clone();
  const explodeRot = new THREE.Euler(baseRot.x + rx, baseRot.y + ry, baseRot.z + rz);
  ctx.explodables.push({
    object,
    basePos,
    explodePos,
    baseRot,
    explodeRot,
  });
}

function buildCartonMesh(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette,
  width: number,
  height: number,
  depth: number
): THREE.Mesh {
  const frontTex = trackTex(
    ctx,
    createProductLabelTexture(product, palette, ctx.maxAnisotropy, 'carton')
  );
  const sideTex = trackTex(
    ctx,
    createProductLabelTexture(product, palette, ctx.maxAnisotropy, 'side')
  );

  const geo = trackGeo(ctx, new RoundedBoxGeometry(width, height, depth, 3, Math.min(width, depth) * 0.04));

  const frontMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.42,
      metalness: 0.04,
    })
  );
  const sideMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.48,
      metalness: 0.02,
    })
  );
  const capMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.45,
      metalness: 0.05,
    })
  );

  // Box face order: +X, -X, +Y, -Y, +Z (front), -Z (back)
  const mesh = new THREE.Mesh(geo, [sideMat, sideMat, capMat, capMat, frontMat, frontMat]);
  mesh.castShadow = !ctx.isSoftwareGl;
  mesh.receiveShadow = !ctx.isSoftwareGl;
  return mesh;
}

function buildAmberBottleGroup(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette,
  radius: number,
  height: number,
  isWhiteBottle = false
): THREE.Group {
  const bottleGroup = new THREE.Group();

  // Lathe profile for authentic pharmaceutical syrup/supplement bottle
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.92, 0),
    new THREE.Vector2(radius, height * 0.06),
    new THREE.Vector2(radius, height * 0.64),
    new THREE.Vector2(radius * 0.56, height * 0.78),
    new THREE.Vector2(radius * 0.52, height * 0.88),
    new THREE.Vector2(radius * 0.58, height * 0.9),
    new THREE.Vector2(radius * 0.58, height * 0.92),
    new THREE.Vector2(radius * 0.46, height * 0.92),
  ];

  const bottleGeo = trackGeo(ctx, new THREE.LatheGeometry(pts, 36));
  const bottleMat = trackMat(
    ctx,
    isWhiteBottle
      ? new THREE.MeshStandardMaterial({
          color: palette.bottleColor,
          roughness: 0.28,
          metalness: 0.02,
        })
      : ctx.isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: palette.bottleColor,
            roughness: 0.16,
            metalness: 0.08,
          })
        : new THREE.MeshPhysicalMaterial({
            color: palette.bottleColor,
            roughness: 0.14,
            metalness: 0.02,
            clearcoat: 0.85,
            clearcoatRoughness: 0.12,
            ior: 1.52,
          })
  );

  const bodyMesh = new THREE.Mesh(bottleGeo, bottleMat);
  bodyMesh.castShadow = !ctx.isSoftwareGl;
  bodyMesh.receiveShadow = !ctx.isSoftwareGl;
  bottleGroup.add(bodyMesh);

  // Curved wrap-around bottle label
  const labelTex = trackTex(
    ctx,
    createProductLabelTexture(product, palette, ctx.maxAnisotropy, 'bottle')
  );
  const labelGeo = trackGeo(
    ctx,
    new THREE.CylinderGeometry(
      radius * 1.012,
      radius * 1.012,
      height * 0.48,
      36,
      1,
      true,
      -Math.PI * 0.65,
      Math.PI * 1.3
    )
  );
  const labelMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.45,
      metalness: 0.02,
    })
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = height * 0.35;
  labelMesh.rotation.y = Math.PI * 0.5;
  bottleGroup.add(labelMesh);

  // Tamper-evident neck collar ring
  const collarGeo = trackGeo(
    ctx,
    new THREE.CylinderGeometry(radius * 0.59, radius * 0.59, height * 0.045, 28)
  );
  const accentMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: palette.secondary,
      roughness: 0.35,
      metalness: 0.05,
    })
  );
  const collarMesh = new THREE.Mesh(collarGeo, accentMat);
  collarMesh.position.y = height * 0.81;
  bottleGroup.add(collarMesh);

  // Ribbed screw cap (explodable upward)
  const capGroup = new THREE.Group();
  capGroup.position.y = height * 0.87;

  const capGeo = trackGeo(
    ctx,
    new THREE.CylinderGeometry(radius * 0.6, radius * 0.62, height * 0.14, 28)
  );
  const capMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: palette.capColor,
      roughness: 0.32,
      metalness: 0.08,
    })
  );
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = height * 0.06;
  capMesh.castShadow = !ctx.isSoftwareGl;
  capGroup.add(capMesh);

  // Cap grip ribs
  const ribGeo = trackGeo(ctx, new THREE.BoxGeometry(0.018, height * 0.11, 0.024));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, capMat);
    rib.position.set(
      Math.cos(angle) * radius * 0.61,
      height * 0.06,
      Math.sin(angle) * radius * 0.61
    );
    rib.rotation.y = -angle;
    capGroup.add(rib);
  }

  bottleGroup.add(capGroup);
  registerExplodable(ctx, capGroup, 0, 0.48, 0, 0, Math.PI * 0.25, 0);

  return bottleGroup;
}

function buildBlisterStrip(
  ctx: BuildContext,
  palette: ProductPalette,
  isCapsule = false
): THREE.Group {
  const strip = new THREE.Group();

  const cardGeo = trackGeo(ctx, new RoundedBoxGeometry(0.95, 0.025, 1.45, 2, 0.01));
  const foilMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: '#CBD5E1',
      roughness: 0.26,
      metalness: 0.86,
    })
  );
  const card = new THREE.Mesh(cardGeo, foilMat);
  card.castShadow = !ctx.isSoftwareGl;
  card.receiveShadow = !ctx.isSoftwareGl;
  strip.add(card);

  const blisterMat = trackMat(
    ctx,
    new THREE.MeshPhysicalMaterial({
      color: '#F8FAFC',
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.48,
      clearcoat: 0.9,
    })
  );

  const pillColorA = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.22,
      metalness: 0.04,
    })
  );
  const pillColorB = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.26,
      metalness: 0.02,
    })
  );

  const domeGeo = trackGeo(
    ctx,
    isCapsule
      ? new THREE.CapsuleGeometry(0.085, 0.16, 6, 14)
      : new THREE.CylinderGeometry(0.115, 0.135, 0.085, 20)
  );
  const pillHalfGeo = trackGeo(
    ctx,
    isCapsule
      ? new THREE.CapsuleGeometry(0.068, 0.07, 6, 12)
      : new THREE.CylinderGeometry(0.095, 0.095, 0.055, 20)
  );

  const rows = 4;
  const cols = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c - 0.5) * 0.42;
      const pz = (r - 1.5) * 0.32;

      const pill = new THREE.Mesh(pillHalfGeo, (r + c) % 2 === 0 ? pillColorA : pillColorB);
      pill.position.set(px, 0.036, pz);
      if (isCapsule) {
        pill.rotation.z = Math.PI * 0.5;
      }
      strip.add(pill);

      const dome = new THREE.Mesh(domeGeo, blisterMat);
      dome.position.set(px, 0.05, pz);
      if (isCapsule) {
        dome.rotation.z = Math.PI * 0.5;
      }
      strip.add(dome);
    }
  }

  return strip;
}

function buildTabletOrSupplementModel(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette
): THREE.Group {
  const root = new THREE.Group();

  // Supplement capsule bottle products
  const isBottleSupplement =
    product.id === 'revital-h' || product.id === 'himalaya-liv52';

  if (isBottleSupplement) {
    const carton = buildCartonMesh(ctx, product, palette, 1.05, 1.82, 0.78);
    carton.position.set(-0.34, 0.91, -0.14);
    carton.rotation.y = 0.22;
    root.add(carton);
    registerExplodable(ctx, carton, -0.35, 0.15, -0.25, 0, 0.1, 0);

    const bottle = buildAmberBottleGroup(
      ctx,
      product,
      palette,
      0.34,
      1.36,
      product.id === 'himalaya-liv52'
    );
    bottle.position.set(0.46, 0, 0.24);
    root.add(bottle);
    registerExplodable(ctx, bottle, 0.32, 0.08, 0.22, 0, -0.15, 0);

    // 2 signature capsules resting in front
    const capA = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.22, metalness: 0.05 })
    );
    const capB = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ color: palette.secondary, roughness: 0.22, metalness: 0.05 })
    );
    const halfGeo = trackGeo(ctx, new THREE.CapsuleGeometry(0.065, 0.08, 8, 16));

    for (let i = 0; i < 2; i++) {
      const capGroup = new THREE.Group();
      const top = new THREE.Mesh(halfGeo, capA);
      top.position.y = 0.055;
      const bottom = new THREE.Mesh(halfGeo, capB);
      bottom.position.y = -0.055;
      capGroup.add(top, bottom);
      capGroup.position.set(0.02 + i * 0.26, 0.065, 0.78 - i * 0.08);
      capGroup.rotation.set(0, 0.4 + i * 0.6, Math.PI * 0.5);
      capGroup.castShadow = !ctx.isSoftwareGl;
      root.add(capGroup);
      registerExplodable(ctx, capGroup, 0.05 * i, 0.24 + i * 0.08, 0.25, 0.2, 0.4, 0);
    }

    return root;
  }

  // Standard tablet carton + emerging blister strip + loose tablets
  const carton = buildCartonMesh(ctx, product, palette, 1.38, 1.72, 0.56);
  carton.position.set(-0.22, 0.86, -0.08);
  carton.rotation.y = 0.18;
  root.add(carton);
  registerExplodable(ctx, carton, -0.3, 0, -0.22, 0, 0.08, 0);

  const blister = buildBlisterStrip(ctx, palette, product.category === 'supplements');
  blister.position.set(0.42, 0.76, 0.26);
  blister.rotation.set(Math.PI * 0.42, -0.25, -0.14);
  root.add(blister);
  registerExplodable(ctx, blister, 0.45, 0.34, 0.36, -0.15, -0.12, 0.08);

  // Two scored pharmaceutical tablets in foreground
  const tabletGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.115, 0.115, 0.052, 24));
  const tabletMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3, metalness: 0.02 })
  );
  for (let i = 0; i < 2; i++) {
    const tab = new THREE.Mesh(tabletGeo, tabletMat);
    tab.position.set(-0.08 + i * 0.29, 0.026, 0.66 - i * 0.07);
    tab.castShadow = !ctx.isSoftwareGl;
    root.add(tab);
    registerExplodable(ctx, tab, 0, 0.22 + i * 0.08, 0.28, 0.3, 0, 0.2);
  }

  return root;
}

function buildSyrupOrDropModel(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette
): THREE.Group {
  const root = new THREE.Group();
  const isDrop = product.category === 'drops';
  const isJar = product.id === 'dabur-chyawanprash';
  const isLotion = product.id === 'johnson-baby-lotion' || product.id === 'hand-sanitizer';

  if (isJar) {
    // Wide cylindrical Ayurvedic jar + screw lid + front label
    const jarGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.56, 0.52, 1.18, 36));
    const jarMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({
        color: palette.bottleColor,
        roughness: 0.24,
        metalness: 0.05,
      })
    );
    const jar = new THREE.Mesh(jarGeo, jarMat);
    jar.position.set(0.32, 0.59, 0.12);
    jar.castShadow = !ctx.isSoftwareGl;
    root.add(jar);

    const wrapTex = trackTex(
      ctx,
      createProductLabelTexture(product, palette, ctx.maxAnisotropy, 'bottle')
    );
    const wrapGeo = trackGeo(
      ctx,
      new THREE.CylinderGeometry(0.568, 0.545, 0.72, 36, 1, true, -Math.PI * 0.65, Math.PI * 1.3)
    );
    const wrapMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.42 })
    );
    const wrap = new THREE.Mesh(wrapGeo, wrapMat);
    wrap.position.set(0.32, 0.58, 0.12);
    wrap.rotation.y = Math.PI * 0.5;
    root.add(wrap);

    const lidGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.58, 0.58, 0.22, 36));
    const lidMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ color: palette.capColor, roughness: 0.3, metalness: 0.08 })
    );
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.position.set(0.32, 1.28, 0.12);
    lid.castShadow = !ctx.isSoftwareGl;
    root.add(lid);
    registerExplodable(ctx, lid, 0, 0.45, 0, 0, 0.3, 0);

    const carton = buildCartonMesh(ctx, product, palette, 1.12, 1.48, 0.92);
    carton.position.set(-0.56, 0.74, -0.18);
    carton.rotation.y = 0.24;
    root.add(carton);
    registerExplodable(ctx, carton, -0.38, 0, -0.22, 0, 0.1, 0);
    return root;
  }

  // Carton companion
  const carton = buildCartonMesh(
    ctx,
    product,
    palette,
    isDrop ? 0.72 : 0.96,
    isDrop ? 1.36 : 1.92,
    isDrop ? 0.64 : 0.88
  );
  carton.position.set(-0.42, isDrop ? 0.68 : 0.96, -0.16);
  carton.rotation.y = 0.22;
  root.add(carton);
  registerExplodable(ctx, carton, -0.35, 0.08, -0.22, 0, 0.12, 0);

  // Main bottle
  const bottle = buildAmberBottleGroup(
    ctx,
    product,
    palette,
    isDrop ? 0.24 : 0.38,
    isDrop ? 1.05 : 1.66,
    isDrop || isLotion
  );
  bottle.position.set(0.42, 0, 0.2);
  root.add(bottle);
  registerExplodable(ctx, bottle, 0.26, 0.05, 0.18, 0, -0.15, 0);

  if (!isDrop && !isLotion) {
    // Graduated translucent dosing cup in front
    const cupPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.15, 0),
      new THREE.Vector2(0.19, 0.32),
      new THREE.Vector2(0.175, 0.32),
      new THREE.Vector2(0.135, 0.02),
      new THREE.Vector2(0, 0.02),
    ];
    const cupGeo = trackGeo(ctx, new THREE.LatheGeometry(cupPts, 28));
    const cupMat = trackMat(
      ctx,
      new THREE.MeshPhysicalMaterial({
        color: '#F1F5F9',
        roughness: 0.18,
        transparent: true,
        opacity: 0.62,
      })
    );
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(0.04, 0, 0.78);
    cup.castShadow = !ctx.isSoftwareGl;
    root.add(cup);
    registerExplodable(ctx, cup, 0.1, 0.24, 0.32, 0, 0, 0);
  }

  return root;
}

function buildOtcOrDailyModel(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette
): THREE.Group {
  if (product.id === 'betadine-antiseptic' || product.id === 'hand-sanitizer') {
    return buildSyrupOrDropModel(ctx, product, palette);
  }

  const root = new THREE.Group();

  if (product.id === 'dettol-soap') {
    const carton = buildCartonMesh(ctx, product, palette, 1.38, 0.94, 0.62);
    carton.position.set(-0.22, 0.47, -0.14);
    carton.rotation.y = 0.2;
    root.add(carton);
    registerExplodable(ctx, carton, -0.25, 0, -0.25);

    const soapGeo = trackGeo(ctx, new RoundedBoxGeometry(1.12, 0.34, 0.68, 5, 0.12));
    const soapMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({
        color: '#0A7C59',
        roughness: 0.34,
        metalness: 0.03,
      })
    );
    const soap = new THREE.Mesh(soapGeo, soapMat);
    soap.position.set(0.28, 0.17, 0.48);
    soap.rotation.y = -0.28;
    soap.castShadow = !ctx.isSoftwareGl;
    root.add(soap);
    registerExplodable(ctx, soap, 0.22, 0.28, 0.32, 0.15, -0.2, 0);
    return root;
  }

  // Ointment tube (Volini Gel) + Retail Carton
  const carton = buildCartonMesh(ctx, product, palette, 1.56, 0.62, 0.52);
  carton.position.set(-0.18, 0.31, -0.18);
  carton.rotation.y = 0.22;
  root.add(carton);
  registerExplodable(ctx, carton, -0.25, 0, -0.28);

  const tubeGroup = new THREE.Group();
  tubeGroup.position.set(0.24, 0.26, 0.44);
  tubeGroup.rotation.set(0, -0.3, Math.PI * 0.5);

  const tubeBodyGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.19, 0.22, 1.18, 28));
  const tubeTex = trackTex(
    ctx,
    createProductLabelTexture(product, palette, ctx.maxAnisotropy, 'bottle')
  );
  const tubeMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      map: tubeTex,
      roughness: 0.32,
      metalness: 0.14,
    })
  );
  const tubeMesh = new THREE.Mesh(tubeBodyGeo, tubeMat);
  tubeMesh.castShadow = !ctx.isSoftwareGl;
  tubeGroup.add(tubeMesh);

  // Crimped end seal
  const crimpGeo = trackGeo(ctx, new RoundedBoxGeometry(0.06, 0.16, 0.44, 2, 0.01));
  const crimpMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({ color: palette.primary, roughness: 0.35 })
  );
  const crimp = new THREE.Mesh(crimpGeo, crimpMat);
  crimp.position.y = 0.64;
  tubeGroup.add(crimp);

  // Screw nozzle cap
  const capGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.11, 0.14, 0.26, 16));
  const capMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({ color: palette.capColor, roughness: 0.28 })
  );
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = -0.7;
  tubeGroup.add(cap);
  registerExplodable(ctx, cap, 0, -0.35, 0);

  root.add(tubeGroup);
  registerExplodable(ctx, tubeGroup, 0.22, 0.34, 0.28, 0, 0, -0.15);

  return root;
}

function buildDeviceOrDiabetesModel(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette
): THREE.Group {
  if (product.id === 'insulin-pen-care') {
    const root = new THREE.Group();
    const carton = buildCartonMesh(ctx, product, palette, 1.48, 0.58, 0.62);
    carton.position.set(-0.18, 0.29, -0.18);
    carton.rotation.y = 0.18;
    root.add(carton);
    registerExplodable(ctx, carton, -0.25, 0, -0.24);

    // Sleek insulin pen body
    const penGroup = new THREE.Group();
    penGroup.position.set(0.18, 0.14, 0.48);
    penGroup.rotation.set(0, -0.25, Math.PI * 0.5);

    const barrelGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.1, 0.1, 1.36, 24));
    const barrelMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ color: '#1E40AF', roughness: 0.26, metalness: 0.15 })
    );
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.castShadow = !ctx.isSoftwareGl;
    penGroup.add(barrel);

    const capGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.11, 0.11, 0.42, 24));
    const capMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.22, metalness: 0.5 })
    );
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = -0.68;
    penGroup.add(cap);
    registerExplodable(ctx, cap, 0, -0.35, 0);

    root.add(penGroup);
    registerExplodable(ctx, penGroup, 0.2, 0.32, 0.3);
    return root;
  }

  const root = new THREE.Group();

  // Companion retail box behind monitor
  const carton = buildCartonMesh(ctx, product, palette, 1.24, 1.56, 0.72);
  carton.position.set(-0.44, 0.78, -0.24);
  carton.rotation.y = 0.24;
  root.add(carton);
  registerExplodable(ctx, carton, -0.38, 0.08, -0.32);

  // Medical device housing (angled wedge console)
  const deviceGroup = new THREE.Group();
  deviceGroup.position.set(0.32, 0, 0.24);

  const housingGeo = trackGeo(
    ctx,
    new RoundedBoxGeometry(0.96, 0.42, 1.12, 4, 0.08)
  );
  const housingMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      roughness: 0.32,
      metalness: 0.04,
    })
  );
  const housing = new THREE.Mesh(housingGeo, housingMat);
  housing.position.y = 0.24;
  housing.rotation.x = 0.22;
  housing.castShadow = !ctx.isSoftwareGl;
  housing.receiveShadow = !ctx.isSoftwareGl;
  deviceGroup.add(housing);

  // LCD screen inset
  const screenTex = trackTex(ctx, createMonitorScreenTexture(product, ctx.maxAnisotropy));
  const screenGeo = trackGeo(ctx, new THREE.PlaneGeometry(0.68, 0.62));
  const screenMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      map: screenTex,
      roughness: 0.18,
      metalness: 0.05,
    })
  );
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, 0.46, -0.06);
  screen.rotation.x = -Math.PI * 0.5 + 0.22;
  deviceGroup.add(screen);

  // Tactile Start/Stop button
  const btnGeo = trackGeo(ctx, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24));
  const btnMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.28,
      metalness: 0.08,
    })
  );
  const startBtn = new THREE.Mesh(btnGeo, btnMat);
  startBtn.position.set(0, 0.37, 0.37);
  startBtn.rotation.x = 0.22;
  deviceGroup.add(startBtn);

  // Coiled cuff or test-strip vial
  if (product.category === 'devices') {
    const cuffGeo = trackGeo(
      ctx,
      new THREE.CylinderGeometry(0.28, 0.28, 0.66, 28, 1, true)
    );
    const cuffMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({
        color: '#1E293B',
        roughness: 0.78,
        side: THREE.DoubleSide,
      })
    );
    const cuff = new THREE.Mesh(cuffGeo, cuffMat);
    cuff.position.set(0.62, 0.28, 0.22);
    cuff.rotation.z = Math.PI * 0.5;
    cuff.rotation.y = 0.35;
    cuff.castShadow = !ctx.isSoftwareGl;
    deviceGroup.add(cuff);
    registerExplodable(ctx, cuff, 0.42, 0.2, 0.25);
  }

  root.add(deviceGroup);
  registerExplodable(ctx, deviceGroup, 0.26, 0.16, 0.24);
  return root;
}

function buildSurgicalOrBabyModel(
  ctx: BuildContext,
  product: ProductItem,
  palette: ProductPalette
): THREE.Group {
  if (product.id === 'johnson-baby-lotion') {
    return buildSyrupOrDropModel(ctx, product, palette);
  }

  const root = new THREE.Group();

  if (product.id === 'crepe-bandage') {
    const carton = buildCartonMesh(ctx, product, palette, 1.15, 1.15, 0.72);
    carton.position.set(-0.34, 0.575, -0.15);
    carton.rotation.y = 0.2;
    root.add(carton);
    registerExplodable(ctx, carton, -0.3, 0, -0.2);

    // Rolled elastic cotton bandage cylinder with hollow core
    const rollPts = [
      new THREE.Vector2(0.14, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.42, 0.78),
      new THREE.Vector2(0.14, 0.78),
      new THREE.Vector2(0.14, 0),
    ];
    const rollGeo = trackGeo(ctx, new THREE.LatheGeometry(rollPts, 32));
    const rollMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({
        color: '#F5EFE6',
        roughness: 0.85,
        metalness: 0.0,
      })
    );
    const roll = new THREE.Mesh(rollGeo, rollMat);
    roll.position.set(0.42, 0.42, 0.3);
    roll.rotation.set(Math.PI * 0.5, 0, 0.35);
    roll.castShadow = !ctx.isSoftwareGl;
    root.add(roll);
    registerExplodable(ctx, roll, 0.32, 0.28, 0.28);
    return root;
  }

  // Dispenser / Diaper multi-panel retail pack
  const carton = buildCartonMesh(ctx, product, palette, 1.48, 1.38, 0.84);
  carton.position.set(0, 0.69, 0);
  carton.rotation.y = -0.18;
  root.add(carton);

  // Pull-out tissue/glove/diaper top flap highlight
  const insertGeo = trackGeo(ctx, new RoundedBoxGeometry(1.12, 0.38, 0.56, 3, 0.05));
  const insertMat = trackMat(
    ctx,
    new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      roughness: 0.72,
      metalness: 0.0,
    })
  );
  const insert = new THREE.Mesh(insertGeo, insertMat);
  insert.position.set(0, 1.24, 0);
  insert.rotation.y = -0.18;
  root.add(insert);
  registerExplodable(ctx, insert, 0, 0.48, 0);

  return root;
}

export function buildProduct3DModel(
  product: ProductItem,
  options: { isSoftwareGl: boolean; maxAnisotropy: number }
): BuiltProductModel {
  const ctx: BuildContext = {
    geometries: [],
    materials: [],
    textures: [],
    explodables: [],
    isSoftwareGl: options.isSoftwareGl,
    maxAnisotropy: options.maxAnisotropy,
  };

  const palette = getProductPalette(product);
  let assembly: THREE.Group;

  switch (product.category) {
    case 'tablets':
    case 'supplements':
      assembly = buildTabletOrSupplementModel(ctx, product, palette);
      break;
    case 'syrups':
    case 'drops':
    case 'ayurvedic':
      assembly = buildSyrupOrDropModel(ctx, product, palette);
      break;
    case 'otc':
    case 'daily':
      assembly = buildOtcOrDailyModel(ctx, product, palette);
      break;
    case 'devices':
    case 'diabetes':
      assembly = buildDeviceOrDiabetesModel(ctx, product, palette);
      break;
    case 'surgical':
    case 'baby':
    default:
      assembly = buildSurgicalOrBabyModel(ctx, product, palette);
      break;
  }

  // Normalize scale and ground cleanly at bottom-center (y = 0)
  const root = new THREE.Group();
  root.add(assembly);

  const box = new THREE.Box3().setFromObject(assembly);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetSize = 1.95;
  const scaleFactor = targetSize / maxDim;

  assembly.scale.setScalar(scaleFactor);
  assembly.position.set(
    -center.x * scaleFactor,
    -box.min.y * scaleFactor,
    -center.z * scaleFactor
  );

  const dispose = () => {
    for (const geo of ctx.geometries) geo.dispose();
    for (const mat of ctx.materials) mat.dispose();
    for (const tex of ctx.textures) tex.dispose();
  };

  return {
    root,
    explodables: ctx.explodables,
    dispose,
  };
}
