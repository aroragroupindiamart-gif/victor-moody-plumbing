import type { Location, Service } from "./data";

export type EnrichedLocation = Location;
export type ServiceItem = Service;

export function formatAdminUnit(loc: EnrichedLocation): string {
  const name = (loc.county_name || "").trim();
  if (/\bparish$|\bborough$|\bcounty$|\bcensus area$|\bmunicipality$/i.test(name)) return name;
  if (loc.state_code === "AK" && /anchorage/i.test(name)) return "Municipality of Anchorage";
  if (loc.state_code === "LA") return `${name} Parish`;
  if (loc.state_code === "AK") return `${name} Borough`;
  return `${name} County`;
}

function classifyService(svc: ServiceItem): {
  category: "heater" | "drain" | "toilet" | "pipe" | "pump" | "filtration" | "gas" | "fixture";
  componentPhrase: string;
  failureMode: string;
  complianceNote: string;
} {
  const s = svc.service_slug.toLowerCase();
  if (s.includes("heater") || s.includes("boiler")) {
    return {
      category: "heater",
      componentPhrase: "heat exchangers, anode rods, and pressure relief valves",
      failureMode: "mineral sediment accumulation and thermal transfer loss",
      complianceNote: "pressure vessel and thermal expansion compliance",
    };
  }
  if (s.includes("drain") || s.includes("sewer") || s.includes("clog") || s.includes("rooter") || s.includes("hydro")) {
    return {
      category: "drain",
      componentPhrase: "drain traps, cleanouts, and main sewer laterals",
      failureMode: "grease buildup, scale constriction, and root intrusion",
      complianceNote: "sanitary sewer lateral and trap-seal compliance",
    };
  }
  if (s.includes("toilet") || s.includes("bidet") || s.includes("urinal")) {
    return {
      category: "toilet",
      componentPhrase: "fill valves, flapper seals, and closet flanges",
      failureMode: "mineral seating wear and wax-ring seal deterioration",
      complianceNote: "WaterSense efficiency and backflow prevention standards",
    };
  }
  if (s.includes("sump") || s.includes("pump") || s.includes("ejector") || s.includes("septic")) {
    return {
      category: "pump",
      componentPhrase: "impeller assemblies, check valves, and float switches",
      failureMode: "groundwater overload and silt/sediment binding",
      complianceNote: "stormwater and effluent discharge code compliance",
    };
  }
  if (s.includes("softener") || s.includes("filter") || s.includes("filtration") || s.includes("reverse-osmosis")) {
    return {
      category: "filtration",
      componentPhrase: "resin beds, sediment pre-filters, and bypass manifolds",
      failureMode: "hardness saturation and pressure drop across media",
      complianceNote: "potable water cross-connection and drain air-gap standards",
    };
  }
  if (s.includes("gas") || s.includes("backflow")) {
    return {
      category: "gas",
      componentPhrase: "regulators, shutoff valves, and pressure-test ports",
      failureMode: "diaphragm fatigue and pressure seal leakage",
      complianceNote: "mandatory municipal pressure testing and certification",
    };
  }
  if (s.includes("faucet") || s.includes("sink") || s.includes("garbage-disposal") || s.includes("disposal")) {
    return {
      category: "fixture",
      componentPhrase: "ceramic cartridges, supply stops, and sink P-traps",
      failureMode: "mineral seating wear and strainer seal leakage",
      complianceNote: "potable supply air-gap and flow-rate code compliance",
    };
  }
  if (s.includes("shower") || s.includes("tub") || s.includes("bath") || s.includes("valve") || s.includes("bibb")) {
    return {
      category: "fixture",
      componentPhrase: "pressure-balancing mixing valves, diverter stems, and cartridges",
      failureMode: "thermostatic cartridge scaling and stem O-ring fatigue",
      complianceNote: "ASSE anti-scald mixing valve and backflow standards",
    };
  }
  if (s.includes("pipe") || s.includes("leak") || s.includes("burst") || s.includes("repipe") || s.includes("slab") || s.includes("main") || s.includes("water-line") || s.includes("sewer-line")) {
    return {
      category: "pipe",
      componentPhrase: "supply manifolds, dielectric unions, and shutoff valves",
      failureMode: "pinhole oxidation, joint fatigue, and surge stress",
      complianceNote: "main-line pressure regulation and municipal sign-off",
    };
  }
  return {
    category: "fixture",
    componentPhrase: "cartridge assemblies, supply stops, and aerators",
    failureMode: "calcium scale buildup and O-ring compression wear",
    complianceNote: "standard residential plumbing fixture code compliance",
  };
}

export function generateLocalNarratives(loc: EnrichedLocation, svc: ServiceItem, salt = 0) {
  const adminUnit = formatAdminUnit(loc);
  const svcMeta = classifyService(svc);
  const homeYear = loc.median_home_year || loc.median_home_age;
  const variant = Math.abs((loc.id * 17 + svc.id * 13 + salt * 37)) % 3;

  // 1. Water Quality & Mineral Dynamics (aligned 1:1 with water_hardness_desc thresholds)
  let waterDynamics = "";
  if (loc.water_hardness_ppm >= 180) {
    const openers = [
      `Water supplied across ${loc.place_name} measures ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
      `Regional water hardness in ${loc.place_name} averages ${loc.water_hardness_ppm} PPM, classified as ${loc.water_hardness_desc}.`,
      `Across ${adminUnit}, residential water serving ${loc.place_name} tests near ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
    ];
    waterDynamics = `${openers[variant]} For ${svc.service_name.toLowerCase()} in ${loc.place_name}, elevated dissolved calcium and magnesium accelerate scale deposits inside ${svcMeta.componentPhrase}, leading to ${svcMeta.failureMode}.`;
  } else if (loc.water_hardness_ppm >= 121) {
    const openers = [
      `Water in ${loc.place_name} averages ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
      `Residential supply lines in ${loc.place_name} carry ${loc.water_hardness_desc.toLowerCase()} water around ${loc.water_hardness_ppm} PPM.`,
      `Throughout ${loc.place_name} (${adminUnit}), mineral hardness averages ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
    ];
    waterDynamics = `${openers[variant]} At this hardness level, progressive mineral deposits form around ${svcMeta.componentPhrase} during ${svc.service_name.toLowerCase()} work, contributing to ${svcMeta.failureMode} over time.`;
  } else if (loc.water_hardness_ppm >= 61) {
    const openers = [
      `Water testing in ${loc.place_name} shows ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
      `Properties in ${loc.place_name} receive ${loc.water_hardness_desc.toLowerCase()} water measuring roughly ${loc.water_hardness_ppm} PPM.`,
      `Local supply across ${adminUnit} runs near ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
    ];
    waterDynamics = `${openers[variant]} While moderate mineral levels limit heavy scaling, routine ${svc.service_name.toLowerCase()} inspections still check ${svcMeta.componentPhrase} for gradual buildup and ${svcMeta.failureMode}.`;
  } else {
    const openers = [
      `Water delivered in ${loc.place_name} measures ${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc}).`,
      `${loc.place_name} homes receive naturally ${loc.water_hardness_desc.toLowerCase()} water around ${loc.water_hardness_ppm} PPM.`,
      `Across ${adminUnit}, municipal water in ${loc.place_name} stays low in dissolved minerals at ${loc.water_hardness_ppm} PPM.`,
    ];
    waterDynamics = `${openers[variant]} Low mineral content reduces calcium scaling, so ${svc.service_name.toLowerCase()} evaluations in ${loc.place_name} focus on preventing oxidation and corrosion inside ${svcMeta.componentPhrase}.`;
  }

  // 2. Housing Construction Era & Infrastructure Diagnostic
  let housingDiagnostic = "";
  if (loc.pct_pre_1975_homes >= 50) {
    housingDiagnostic = `About ${loc.pct_pre_1975_homes}% of homes in ${loc.place_name} were built before 1975 (median construction year ${homeYear}), typically using ${loc.dominant_pipe_era.replace(/_/g, " ")}. During ${svc.service_name.toLowerCase()} calls in ${loc.place_name}, technicians inspect aging transitions, wall stubs, and underground connections for corrosion or root stress.`;
  } else if (loc.pct_pre_1975_homes >= 25) {
    housingDiagnostic = `With a median residential build year of ${homeYear} (${loc.pct_pre_1975_homes}% pre-1975), ${loc.place_name} neighborhoods mix older ${loc.dominant_pipe_era.replace(/_/g, " ")} runs with newer renovations. Service work in ${adminUnit} checks joint transitions, venting, and supply sizing across mixed-era piping.`;
  } else {
    housingDiagnostic = `With newer housing stock (median build year ${homeYear}), ${loc.place_name} properties largely use modern supply manifolds and composite drainage. Our ${svc.service_name.toLowerCase()} diagnostics in ${loc.place_name} verify pressure balance, crimp/expansion fittings, and valve integrity.`;
  }

  // 3. Climate, Soil & Freeze Protocol
  let climateProtocol = "";
  if (loc.frost_line_depth_inches >= 30) {
    climateProtocol = `In ${loc.place_name}'s ${loc.climate_zone} climate with a ${loc.frost_line_depth_inches}-inch regional frost depth, cold snaps put exposed exterior lines, crawlspaces, and unheated runs at freeze-burst risk. Installations in ${adminUnit} prioritize thermal insulation and frost-proof shutoffs.`;
  } else if (loc.frost_line_depth_inches >= 10) {
    climateProtocol = `Operating in a ${loc.climate_zone} climate with a ${loc.frost_line_depth_inches}-inch frost line, ${loc.place_name} experiences seasonal freeze-thaw cycles that stress exterior valves and hose bibbs. Proper insulation and vacuum breakers protect ${loc.place_name} supply lines year-round.`;
  } else {
    climateProtocol = `In ${loc.place_name}'s ${loc.climate_zone} climate (minimal ${loc.frost_line_depth_inches}-inch frost depth), soil expansion, slab movement, and UV heat exposure are the primary stresses on underground laterals and outdoor shutoff assemblies.`;
  }

  const utilityName =
    loc.water_district_verified && loc.water_district_name
      ? loc.water_district_name
      : `Local water utility serving ${loc.place_name}`;

  const complianceSpecs = {
    utilityDistrict: utilityName,
    hardnessRating: `${loc.water_hardness_ppm} PPM (${loc.water_hardness_desc})`,
    psiStandard: loc.municipal_psi_standard,
    permitDepartment: `Local ${loc.place_name} building & permitting office`,
    inspectionRequirement: `${svcMeta.complianceNote.charAt(0).toUpperCase() + svcMeta.complianceNote.slice(1)} in ${loc.place_name}`,
  };

  return {
    waterDynamics,
    housingDiagnostic,
    climateProtocol,
    complianceSpecs,
  };
}
