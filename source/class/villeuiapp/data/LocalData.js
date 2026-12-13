/**
 * Centralized Reactive Application State & LocalStorage Engine (`villeuiapp.data.LocalData`).
 *
 * Holds the static 30-range West Texas (Trans-Pecos) dataset (`LocalData.RANGES`)
 * with zero per-record marshaling overhead, while exposing reactive properties
 * (`visitedIds`, `favoriteIds`, `notes`, `userName`, `userEmail`, `userInitials`,
 * `appearanceMode`, `vendorTheme`) that auto-persist to `localStorage` and fire
 * change events across `Dashboard`, `RangeSearch`, `RangeDetails`, `AppShell`, and `Settings`.
 */
qx.Class.define("villeuiapp.data.LocalData", {
  type: "singleton",
  extend: qx.core.Object,

  statics: {
    DATASET_INFO: {
  "title": "West Texas (Trans-Pecos) Mountain Ranges",
  "version": "4.0",
  "region": "Trans-Pecos, West Texas, USA",
  "total_ranges": 30,
  "units": {
    "elevation": "feet (elevation_ft) and meters (elevation_m)",
    "coordinates": "WGS84 decimal degrees (lat, lon)"
  }
},
    RANGES: [
  {
    "id": "guadalupe_mountains",
    "name": "Guadalupe Mountains",
    "counties": [
      "Culberson",
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Guadalupe Peak",
      "elevation_ft": 8751,
      "elevation_m": 2667,
      "lat": 31.8913,
      "lon": -104.8606
    },
    "notable_secondary_peaks": [
      "Bush Mountain",
      "Shumard Peak",
      "Bartlett Peak",
      "El Capitan"
    ],
    "nearest_towns": [
      "Pine Springs, TX",
      "Dell City, TX",
      "Salt Flat, TX",
      "Carlsbad, NM",
      "Whites City, NM"
    ],
    "geology": "Uplifted Permian-age Capitan Reef limestone block faulted along its western escarpment, exposing one of the world's finest fossilized marine reefs.",
    "summary": "Home to the highest natural point in Texas, rising dramatically more than 3,000 feet above the surrounding Chihuahuan Desert salt flats.",
    "ecological_zones": [
      "Chihuahuan Desert scrub (creosote, lechuguilla, agave) at the base",
      "Riparian canyon woodlands (bigtooth maple, Texas madrone, ponderosa pine) in McKittrick Canyon",
      "Montane sky-island conifer forest (Douglas fir, southwestern white pine, quaking aspen) above 7,500 ft"
    ],
    "historical_notes": "Inhabited for millennia by Indigenous peoples including the Mescalero Apache. Site of the 1858 Butterfield Overland Mail route through Guadalupe Pass and the Pinery Station.",
    "notable_wildlife": [
      "Elk",
      "Mule deer",
      "Mountain lion",
      "Black bear",
      "Peregrine falcon",
      "Montezuma quail"
    ],
    "public_access": "Extensive public access via Guadalupe Mountains National Park, featuring over 80 miles of trails including the Guadalupe Peak Trail and McKittrick Canyon.",
    "protected_areas": [
      "Guadalupe Mountains National Park"
    ]
  },
  {
    "id": "davis_mountains",
    "name": "Davis Mountains",
    "counties": [
      "Jeff Davis"
    ],
    "highest_peak": {
      "name": "Mount Livermore",
      "elevation_ft": 8378,
      "elevation_m": 2554,
      "lat": 30.6331,
      "lon": -104.1731
    },
    "notable_secondary_peaks": [
      "Sawtooth Mountain",
      "Blue Mountain",
      "Black Mountain",
      "Timber Mountain"
    ],
    "nearest_towns": [
      "Fort Davis, TX",
      "Alpine, TX",
      "Marfa, TX",
      "Balmorhea, TX",
      "Valentine, TX"
    ],
    "geology": "Eroded Tertiary volcanic field composed of rhyolite, trachyte, tuff, and basalt flows extruded roughly 35 to 39 million years ago.",
    "summary": "The most extensive mountain range wholly within Texas, characterized by rugged volcanic peaks, high grassy basins, and pine-oak woodlands.",
    "ecological_zones": [
      "High desert grasslands (blue grama, sideoats grama, Emory oak)",
      "Pinyon-juniper-oak woodlands on mid-elevation slopes",
      "Mesic montane forest (ponderosa pine, southwestern white pine, quaking aspen) in upper canyons of Mount Livermore"
    ],
    "historical_notes": "Named for Fort Davis, established in 1854 to protect travelers along the San Antonio-El Paso Road from Comanche and Apache raids; later garrisoned by Buffalo Soldiers.",
    "notable_wildlife": [
      "Montezuma quail",
      "Black bear",
      "Desert mule deer",
      "Golden eagle",
      "Acorn woodpecker",
      "Gray fox"
    ],
    "public_access": "Public hiking and camping at Davis Mountains State Park and Madera Canyon Trail; limited seasonal open days at The Nature Conservancy's Davis Mountains Preserve; most interior peaks are private ranchland.",
    "protected_areas": [
      "Davis Mountains State Park",
      "Davis Mountains Preserve (The Nature Conservancy)",
      "Fort Davis National Historic Site"
    ]
  },
  {
    "id": "chisos_mountains",
    "name": "Chisos Mountains",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Emory Peak",
      "elevation_ft": 7825,
      "elevation_m": 2385,
      "lat": 29.2461,
      "lon": -103.3053
    },
    "notable_secondary_peaks": [
      "Lost Mine Peak",
      "Casa Grande",
      "Toll Mountain",
      "South Rim"
    ],
    "nearest_towns": [
      "Study Butte, TX",
      "Terlingua, TX",
      "Lajitas, TX",
      "Marathon, TX"
    ],
    "geology": "Oligocene igneous intrusions, lava flows, and ash-flow tuffs sculpted by erosion into dramatic spires, cliffs, and a central high basin.",
    "summary": "The only mountain range in the United States entirely contained within a single national park, rising like a forested oasis above the Big Bend desert.",
    "ecological_zones": [
      "Lower Chihuahuan Desert scrub (ocotillo, sotol, prickly pear)",
      "Chisos oak-pinyon-juniper woodland in The Basin",
      "Relict sky-island canyon forest (Arizona cypress, Douglas fir, bigtooth maple) in Boot Canyon"
    ],
    "historical_notes": "Stronghold of the Chisos and Mescalero Apache peoples; site of a Civilian Conservation Corps camp in the 1930s that built the Chisos Basin road and Lost Mine Trail.",
    "notable_wildlife": [
      "Colima warbler",
      "Mexican black bear",
      "Carmen Mountains white-tailed deer",
      "Mountain lion",
      "Peregrine falcon",
      "Lucifer hummingbird"
    ],
    "public_access": "Fully accessible within Big Bend National Park with paved road access to Chisos Basin and extensive trails including South Rim, Emory Peak, and Lost Mine.",
    "protected_areas": [
      "Big Bend National Park"
    ]
  },
  {
    "id": "chinati_mountains",
    "name": "Chinati Mountains",
    "counties": [
      "Presidio"
    ],
    "highest_peak": {
      "name": "Chinati Peak",
      "elevation_ft": 7728,
      "elevation_m": 2355,
      "lat": 29.9517,
      "lon": -104.4803
    },
    "notable_secondary_peaks": [
      "Aguja Peak",
      "South Chinati Peak",
      "West Chinati Peak"
    ],
    "nearest_towns": [
      "Presidio, TX",
      "Marfa, TX",
      "Ruidosa, TX",
      "Candelaria, TX"
    ],
    "geology": "Collapsed Oligocene volcanic caldera complex featuring thick rhyolitic ash-flow tuffs, lava domes, and deeply incised canyons.",
    "summary": "A remote, rugged volcanic range overlooking the Rio Grande valley in southwestern Presidio County with dramatic escarpments and natural springs.",
    "ecological_zones": [
      "Rio Grande desert scrub (creosote, mesquite, candelilla)",
      "Desert grassland and sotol-lechuguilla slopes",
      "Oak-pinyon woodland and spring-fed cottonwood-willow riparian canyons"
    ],
    "historical_notes": "Site of late 19th- and early 20th-century silver and lead mining camps such as Shafter on the southeastern flank; later inspired artist Donald Judd's Chinati Foundation in nearby Marfa.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mountain lion",
      "Golden eagle",
      "Javelina",
      "Zone-tailed hawk",
      "Trans-Pecos rat snake"
    ],
    "public_access": "Limited public access via Chinati Mountains State Natural Area (currently restricted/guided access due to lack of public road infrastructure); surrounding peaks are private.",
    "protected_areas": [
      "Chinati Mountains State Natural Area"
    ]
  },
  {
    "id": "franklin_mountains",
    "name": "Franklin Mountains",
    "counties": [
      "El Paso"
    ],
    "highest_peak": {
      "name": "North Franklin Peak",
      "elevation_ft": 7192,
      "elevation_m": 2192,
      "lat": 31.9028,
      "lon": -106.4936
    },
    "notable_secondary_peaks": [
      "South Franklin Peak",
      "Mount Franklin",
      "Anthony's Nose",
      "Ranger Peak"
    ],
    "nearest_towns": [
      "El Paso, TX",
      "Anthony, TX",
      "Canutillo, TX",
      "Sunland Park, NM"
    ],
    "geology": "West-tilted fault-block mountain range exposing Precambrian granites, rhyolites, and Red Bluff granite overlain by Paleozoic sedimentary strata.",
    "summary": "Bisecting the city of El Paso, this steep desert range forms the largest urban wilderness park in the continental United States.",
    "ecological_zones": [
      "Alluvial fan Chihuahuan Desert scrub (creosote, tarbush, honey mesquite)",
      "Rocky limestone and granite slope succulent communities (agave, ocotillo, barrel cactus)",
      "High-elevation desert grassland and sparse one-seed juniper stands"
    ],
    "historical_notes": "Contains thousands of years of Indigenous pictographs at Hueco and Franklin sites, historic tin mining ruins from the early 1900s, and the Wyler Aerial Tramway.",
    "notable_wildlife": [
      "Mule deer",
      "Golden eagle",
      "Rock squirrel",
      "Greater roadrunner",
      "Western diamondback rattlesnake",
      "Banded rock rattlesnake"
    ],
    "public_access": "Extensive public trail system (over 100 miles) within Franklin Mountains State Park, including trails to North Franklin Peak, Aztec Caves, and Ron Coleman Trail.",
    "protected_areas": [
      "Franklin Mountains State Park"
    ]
  },
  {
    "id": "eagle_mountains",
    "name": "Eagle Mountains",
    "counties": [
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Eagle Peak",
      "elevation_ft": 7484,
      "elevation_m": 2281,
      "lat": 30.9206,
      "lon": -105.0853
    },
    "notable_secondary_peaks": [
      "Wind Mountain",
      "Red Hill",
      "Panther Peak"
    ],
    "nearest_towns": [
      "Sierra Blanca, TX",
      "Van Horn, TX",
      "Indian Hot Springs, TX"
    ],
    "geology": "Tertiary volcanic caldera structure composed of rhyolite, trachyte, and intrusive syenite stocks surrounded by Cretaceous limestone.",
    "summary": "An isolated, towering volcanic massif rising sharply above the Rio Grande floodplain and Devil Ridge in southern Hudspeth County.",
    "ecological_zones": [
      "Lower Chihuahuan Desert scrub (creosote, mariola, lechuguilla)",
      "Tobosa and grama desert grassland on foothills",
      "Pinyon-juniper-gray oak woodland near the summit of Eagle Peak"
    ],
    "historical_notes": "Site of the 1880 Battle of Rattlesnake Springs involving Victorio's Apache band and U.S. Buffalo Soldiers; later mined for fluorspar in the 1940s.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Mountain lion",
      "Golden eagle",
      "Aoudad (introduced)"
    ],
    "public_access": "Entirely private ranchland; no general public trail access without landowner permission.",
    "protected_areas": []
  },
  {
    "id": "sierra_diablo",
    "name": "Sierra Diablo",
    "counties": [
      "Hudspeth",
      "Culberson"
    ],
    "highest_peak": {
      "name": "unnamed high point (Sierra Diablo plateau)",
      "elevation_ft": 6740,
      "elevation_m": 2054,
      "lat": 31.3264,
      "lon": -104.9228
    },
    "notable_secondary_peaks": [
      "Victor Peak",
      "Apache Peak",
      "North Diablo"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Sierra Blanca, TX",
      "Salt Flat, TX"
    ],
    "geology": "Uplifted fault-block plateau of Permian limestone and sandstone bounded on the east by steep, dramatic escarpments.",
    "summary": "A rugged mesa-like range north of Van Horn famed for sheer limestone cliffs, deep canyons, and historic Apache strongholds.",
    "ecological_zones": [
      "Chihuahuan Desert scrub along eastern escarpment talus",
      "Sotol-lechuguilla-agave rimrock communities",
      "Pinyon-juniper-oak plateau woodlands"
    ],
    "historical_notes": "Named 'Devil Mountains' by Spanish explorers; site of Victorio's 1880 skirmishes and Victorio Canyon, plus early silver and copper prospecting.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Mountain lion",
      "Peregrine falcon",
      "Montezuma quail"
    ],
    "public_access": "Mostly private ranchland; Texas Parks and Wildlife manages Sierra Diablo Wildlife Management Area, open only for drawn public hunts and scheduled conservation events.",
    "protected_areas": [
      "Sierra Diablo Wildlife Management Area"
    ]
  },
  {
    "id": "sierra_vieja",
    "name": "Sierra Vieja",
    "counties": [
      "Presidio",
      "Jeff Davis"
    ],
    "highest_peak": {
      "name": "Capote Peak",
      "elevation_ft": 6235,
      "elevation_m": 1900,
      "lat": 30.2889,
      "lon": -104.6486
    },
    "notable_secondary_peaks": [
      "Vieja Peak",
      "Gettysburg Peak",
      "Cuesta del Burro"
    ],
    "nearest_towns": [
      "Valentine, TX",
      "Marfa, TX",
      "Candelaria, TX",
      "Van Horn, TX"
    ],
    "geology": "Faulted volcanic rimrock of Tertiary ignimbrites, tuffs, and basalts forming a steep western escarpment above the Rio Grande trench.",
    "summary": "A dramatic rimrock range along the western edge of the Marfa Plateau, famous for Capote Falls\u2014the highest waterfall in Texas.",
    "ecological_zones": [
      "Chihuahuan Desert scrub on lower river benches",
      "Desert grassland and yucca-sotol rimrock",
      "Spring-fed canyon microhabitats with maidenhair fern, cottonwood, and velvet ash"
    ],
    "historical_notes": "Traversed by historic smugglers' and ranchers' trails descending from the Marfa Plateau to Candelaria along the Rio Grande.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Golden eagle",
      "Gray hawk",
      "Javelina"
    ],
    "public_access": "Entirely private ranchland; no public roads or trails reach the rim or Capote Falls.",
    "protected_areas": []
  },
  {
    "id": "hueco_mountains",
    "name": "Hueco Mountains",
    "counties": [
      "El Paso",
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Cerro Alto",
      "elevation_ft": 6703,
      "elevation_m": 2043,
      "lat": 31.9461,
      "lon": -105.9739
    },
    "notable_secondary_peaks": [
      "Hueco Tanks",
      "Navajo Hill"
    ],
    "nearest_towns": [
      "El Paso, TX",
      "Horizon City, TX",
      "Dell City, TX"
    ],
    "geology": "West-facing faulted limestone escarpment punctuated by Tertiary syenite porphyry intrusions that weather into natural rock basins (huecos).",
    "summary": "An arid limestone and igneous range east of El Paso renowned for natural rainwater cisterns and world-class rock art.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-tarbush flats",
      "Desert grassland and yucca-agave slopes",
      "Ephemeral rock-pool wetlands (huecos) supporting rare aquatic invertebrates and fairy shrimp"
    ],
    "historical_notes": "Over 10,000 years of human visitation recorded in thousands of Jornada Mogollon and Mescalero Apache pictographs; a vital watering stop on the Butterfield Overland Mail route.",
    "notable_wildlife": [
      "Mule deer",
      "Kit fox",
      "Burrowing owl",
      "Swainson's hawk",
      "Tiger salamander"
    ],
    "public_access": "Public access at Hueco Tanks State Park & Historic Site (advance reservations required due to daily visitor caps); northern and eastern peaks are largely private or state trust land.",
    "protected_areas": [
      "Hueco Tanks State Park & Historic Site"
    ]
  },
  {
    "id": "delaware_mountains",
    "name": "Delaware Mountains",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Delaware Mountain (unnamed high point)",
      "elevation_ft": 5890,
      "elevation_m": 1795,
      "lat": 31.5942,
      "lon": -104.5819
    },
    "notable_secondary_peaks": [
      "Seven Heart Gap",
      "Cone Peak"
    ],
    "nearest_towns": [
      "Pine Springs, TX",
      "Orla, TX",
      "Van Horn, TX",
      "Dell City, TX"
    ],
    "geology": "Permian Delaware Mountain Group sandstones, siltstones, and limestones forming a southward continuation of the Guadalupe uplift.",
    "summary": "A long, arid cuesta range extending south from Guadalupe Pass, characterized by west-facing cliffs and broad gypsum plains to the east.",
    "ecological_zones": [
      "Gypsophilous desert scrub on eastern plains",
      "Sotol-lechuguilla-ocotillo escarpment communities",
      "Sparse one-seed juniper and desert grassland on upper benches"
    ],
    "historical_notes": "Crossed by the 1849 Marcy Trail and the 1858 Butterfield Overland Mail stagecoach line through Delaware Springs and Guadalupe Pass.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Scaled quail",
      "Golden eagle",
      "Coyote"
    ],
    "public_access": "Private ranchland; scenic views from US Highway 62/180 and Texas Ranch Road 652.",
    "protected_areas": []
  },
  {
    "id": "beach_mountains",
    "name": "Beach Mountains",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Beach Mountain",
      "elevation_ft": 5935,
      "elevation_m": 1809,
      "lat": 31.1197,
      "lon": -104.8617
    },
    "notable_secondary_peaks": [
      "Bean Hills"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Sierra Blanca, TX"
    ],
    "geology": "Fault-bounded block of Ordovician El Paso Group limestone and Cambrian Van Horn Sandstone resting unconformably on Precambrian basement.",
    "summary": "A compact, flat-topped desert mountain block just north of Van Horn separating the Baylor and Sierra Diablo ranges.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-mariola scrub",
      "Limestone slope agave-lechuguilla-sotol community",
      "Arid summit grassland with sparse redberry juniper"
    ],
    "historical_notes": "Geologically studied since the late 19th century for its clear exposure of the Great Unconformity between Precambrian and Paleozoic rocks.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Javelina",
      "Rock squirrel",
      "Greater roadrunner"
    ],
    "public_access": "Private ranchland; visible directly north of Van Horn along Texas State Highway 54.",
    "protected_areas": []
  },
  {
    "id": "glass_mountains",
    "name": "Glass Mountains",
    "counties": [
      "Brewster",
      "Pecos"
    ],
    "highest_peak": {
      "name": "Old Blue Mountain",
      "elevation_ft": 6525,
      "elevation_m": 1989,
      "lat": 30.4094,
      "lon": -103.3075
    },
    "notable_secondary_peaks": [
      " Cathedral Mountain",
      "Leonard Mountain",
      "Iron Mountain"
    ],
    "nearest_towns": [
      "Marathon, TX",
      "Alpine, TX",
      "Fort Stockton, TX"
    ],
    "geology": "Northwest-tilted Permian marine limestones, dolomites, and shales rich in silicified fossils that glisten in sunlight, inspiring the range's name.",
    "summary": "A crescent-shaped limestone range north of Marathon world-famous among geologists as a global reference section for Permian stratigraphy.",
    "ecological_zones": [
      "Marathon Basin tobosa-grama desert grassland at the base",
      "Sotol-lechuguilla-yucca limestone slopes",
      "Pinyon-juniper-oak woodland on higher northern dip slopes"
    ],
    "historical_notes": "Named Sierra del Vidrio ('Glass Mountains') by Spanish travelers due to glistening glassy limestone; traversed by the historic Comanche War Trail.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Golden eagle",
      "Montezuma quail",
      "Black-tailed jackrabbit"
    ],
    "public_access": "Private ranchland; prominent views from US Highway 385 north of Marathon and US Highway 90.",
    "protected_areas": []
  },
  {
    "id": "christmas_mountains",
    "name": "Christmas Mountains",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Christmas Mountain",
      "elevation_ft": 5728,
      "elevation_m": 1746,
      "lat": 29.4358,
      "lon": -103.4389
    },
    "notable_secondary_peaks": [
      "Paisano Peak",
      "Little Christmas Mountain"
    ],
    "nearest_towns": [
      "Study Butte, TX",
      "Terlingua, TX",
      "Lajitas, TX"
    ],
    "geology": "Domed Tertiary quartz-syenite and rhyolite laccolithic intrusions uplifting surrounding Cretaceous limestones and shales.",
    "summary": "A stark, rugged volcanic range immediately northwest of Big Bend National Park framing the Terlingua Badlands.",
    "ecological_zones": [
      "Hyper-arid Chihuahuan Desert badlands scrub (creosote, candelilla, blind prickly pear)",
      "Sotol-lechuguilla-agave igneous talus slopes",
      "Sparse summit pinyon and scrub oak pockets"
    ],
    "historical_notes": "Site of early 20th-century cinnabar (mercury) prospecting connected to the Terlingua quicksilver mining district.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mountain lion",
      "Mule deer",
      "Peregrine falcon",
      "Cactus wren"
    ],
    "public_access": "Owned by the Texas General Land Office and managed as a restricted conservation easement with no public road or open trail access.",
    "protected_areas": [
      "Christmas Mountains Conservation Area"
    ]
  },
  {
    "id": "sierra_del_carmen",
    "name": "Sierra del Carmen (Texas section)",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Sue Peaks",
      "elevation_ft": 5857,
      "elevation_m": 1785,
      "lat": 29.3833,
      "lon": -102.9833
    },
    "notable_secondary_peaks": [
      "Sierra del Caballo Muerto",
      "McKinney Peak"
    ],
    "nearest_towns": [
      "Marathon, TX",
      "Study Butte, TX",
      "Terlingua, TX",
      "Boquillas del Carmen, Coahuila"
    ],
    "geology": "Faulted Cretaceous limestone blocks forming the northern tip of Mexico's massive Sierra del Carmen uplift, sliced by the Rio Grande at Boquillas Canyon.",
    "summary": "Sheer limestone cliffs and rugged desert canyons along the eastern boundary of Big Bend National Park.",
    "ecological_zones": [
      "Rio Grande riparian corridor (giant reed, tamarisk, cottonwood, willow)",
      "Chihuahuan Desert limestone scrub (candelilla, resurrection plant, living rock cactus)",
      "Upper canyon oak-juniper-sotol shrubland"
    ],
    "historical_notes": "Crossed for centuries via historic river fords near Boquillas; home to early 20th-century fluorspar and silver ore tramways across the Rio Grande.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Carmen Mountains white-tailed deer",
      "Peregrine falcon",
      "Beaver",
      "Vermilion flycatcher"
    ],
    "public_access": "Accessible via Big Bend National Park trails (Boquillas Canyon, Ernst Tinaja) and Black Gap Wildlife Management Area (permit required).",
    "protected_areas": [
      "Big Bend National Park",
      "Black Gap Wildlife Management Area"
    ]
  },
  {
    "id": "quitman_mountains",
    "name": "Quitman Mountains",
    "counties": [
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Quitman Peak",
      "elevation_ft": 6560,
      "elevation_m": 2000,
      "lat": 31.1114,
      "lon": -105.4756
    },
    "notable_secondary_peaks": [
      "Etholen Knobs",
      "Bug Hill"
    ],
    "nearest_towns": [
      "Sierra Blanca, TX",
      "Fort Hancock, TX",
      "Tornillo, TX"
    ],
    "geology": "Elongated Tertiary granite and quartz-monzonite ring-dike pluton intruding folded Cretaceous limestones along the eastern margin of the Hueco Bolson.",
    "summary": "A sharp, narrow north-south ridge west of Sierra Blanca bisected by Quitman Canyon, forming a dramatic wall above the Rio Grande valley.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-mesquite alluvial fans",
      "Granite boulder slope succulent communities (agave, ocotillo, claret cup cactus)",
      "Sparse high-ridge one-seed juniper and scrub oak"
    ],
    "historical_notes": "Named for Fort Quitman, established in 1858 at the southern end of the range to guard the San Antonio-El Paso Road and Rio Grande crossings.",
    "notable_wildlife": [
      "Mule deer",
      "Golden eagle",
      "Kit fox",
      "Javelina",
      "Western diamondback rattlesnake"
    ],
    "public_access": "Private ranchland and state trust parcels; visible from Interstate 10 at Quitman Canyon and Texas Ranch Road 192.",
    "protected_areas": []
  },
  {
    "id": "van_horn_mountains",
    "name": "Van Horn Mountains",
    "counties": [
      "Culberson",
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "High Lonesome Peak",
      "elevation_ft": 5650,
      "elevation_m": 1722,
      "lat": 30.7667,
      "lon": -104.8833
    },
    "notable_secondary_peaks": [
      "Mica Mine Peak",
      "Chispa Mountain"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Valentine, TX",
      "Sierra Blanca, TX"
    ],
    "geology": "Complex fault-block uplift exposing Precambrian metamorphic mica schists and pegmatites overlain by Cretaceous sandstones and Tertiary volcanics.",
    "summary": "A rugged, mineral-rich desert range south of Van Horn separating Lobo Valley from the Rio Grande bolson.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-tarbush basin flats",
      "Sotol-lechuguilla-ocotillo rocky ridges",
      "Desert grassland and sparse juniper draws"
    ],
    "historical_notes": "Site of historic mica and feldspar mining operations in the early-to-mid 20th century, as well as stagecoach stops along the Viejo Pass route.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Pronghorn",
      "Mule deer",
      "Coyote",
      "Scaled quail"
    ],
    "public_access": "Private ranchland; viewable from US Highway 90 between Van Horn and Valentine.",
    "protected_areas": []
  },
  {
    "id": "apache_mountains",
    "name": "Apache Mountains",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Apache Peak",
      "elevation_ft": 5696,
      "elevation_m": 1736,
      "lat": 31.2014,
      "lon": -104.4167
    },
    "notable_secondary_peaks": [
      "Seven Heart Peak"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Kent, TX",
      "Balmorhea, TX"
    ],
    "geology": "Permian Capitan Reef limestone uplift forming the southern rim of the Delaware Basin, structurally analogous to the Guadalupe Mountains.",
    "summary": "A prominent, pale limestone reef range northeast of Van Horn overlooking Interstate 10 and the Salt Basin.",
    "ecological_zones": [
      "Salt-tolerant desert scrub along western Salt Basin margins",
      "Limestone reef sotol-lechuguilla-agave communities",
      "Upper bench desert grassland with redberry juniper"
    ],
    "historical_notes": "Named for Mescalero Apache bands who used its canyons and springs as seasonal camps along travel corridors between the Davis and Guadalupe mountains.",
    "notable_wildlife": [
      "Mule deer",
      "Pronghorn",
      "Golden eagle",
      "Aoudad (introduced)",
      "Badger"
    ],
    "public_access": "Private ranchland; prominent views along Interstate 10 between Van Horn and Kent.",
    "protected_areas": []
  },
  {
    "id": "wylie_mountains",
    "name": "Wylie Mountains",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Wylie Peak",
      "elevation_ft": 5300,
      "elevation_m": 1615,
      "lat": 30.925,
      "lon": -104.7333
    },
    "notable_secondary_peaks": [
      "Cone Hill"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Valentine, TX",
      "Kent, TX"
    ],
    "geology": "Fault-bounded Permian limestone block flanked by alluvial fans separating Lobo Valley from Michigan Flat.",
    "summary": "A compact, flat-topped limestone uplift immediately southeast of Van Horn framing the eastern edge of Lobo Valley.",
    "ecological_zones": [
      "Alluvial fan creosote-mesquite desert scrub",
      "Tobosa and grama grassland flats",
      "Limestone slope lechuguilla-sotol-yucca communities"
    ],
    "historical_notes": "Ranched since the late 19th century following the arrival of the Texas and Pacific Railway through nearby Van Horn in 1881.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Scaled quail",
      "Kit fox",
      "Swainson's hawk"
    ],
    "public_access": "Private ranchland; visible from US Highway 90 and Interstate 10 near Van Horn.",
    "protected_areas": []
  },
  {
    "id": "baylor_mountains",
    "name": "Baylor Mountains",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Baylor Peak",
      "elevation_ft": 5560,
      "elevation_m": 1695,
      "lat": 31.225,
      "lon": -104.75
    },
    "notable_secondary_peaks": [
      "Red Hills"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Salt Flat, TX"
    ],
    "geology": "Faulted Paleozoic dolomites and limestones separated from the Sierra Diablo to the west by a narrow structural graben.",
    "summary": "A rugged limestone range north of Van Horn that forms an important wildlife corridor for desert bighorn sheep.",
    "ecological_zones": [
      "Chihuahuan Desert scrub at lower elevations",
      "Sotol-lechuguilla-agave limestone escarpments",
      "Upper plateau redberry juniper and desert grassland"
    ],
    "historical_notes": "Named for John R. Baylor, 19th-century Texas frontier figure; site of early copper and silver prospecting.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Mountain lion",
      "Golden eagle"
    ],
    "public_access": "Private ranchland; visible east of Texas State Highway 54 north of Van Horn.",
    "protected_areas": []
  },
  {
    "id": "del_norte_mountains",
    "name": "Del Norte Mountains",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Mount Ord",
      "elevation_ft": 6807,
      "elevation_m": 2075,
      "lat": 30.2408,
      "lon": -103.5169
    },
    "notable_secondary_peaks": [
      "Haley Peak",
      "Bird Mountain",
      "Altuda Mountain"
    ],
    "nearest_towns": [
      "Alpine, TX",
      "Marathon, TX",
      "Fort Davis, TX"
    ],
    "geology": "Folded and thrust-faulted Cretaceous limestones capped in the north by Tertiary volcanic flows contiguous with the Davis Mountains.",
    "summary": "A north-south range separating the Alpine and Marathon basins, forming the western rim of the Marathon Uplift.",
    "ecological_zones": [
      "High desert grasslands (grama, bluestem, yucca)",
      "Sotol-lechuguilla limestone slopes",
      "Pinyon-juniper-Emory oak woodlands on Mount Ord and northern ridges"
    ],
    "historical_notes": "Crossed by Del Norte Gap, a major historic pass for Indigenous travelers, Spanish expeditions, and the Chihuahua Trail.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Montezuma quail",
      "Golden eagle",
      "Gray fox"
    ],
    "public_access": "Mostly private ranchland; scenic views from US Highway 90 between Alpine and Marathon and US Highway 385.",
    "protected_areas": []
  },
  {
    "id": "santiago_mountains",
    "name": "Santiago Mountains",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Santiago Peak",
      "elevation_ft": 6521,
      "elevation_m": 1988,
      "lat": 29.8322,
      "lon": -103.4183
    },
    "notable_secondary_peaks": [
      "Black Peak",
      "Persimmon Gap"
    ],
    "nearest_towns": [
      "Marathon, TX",
      "Study Butte, TX",
      "Terlingua, TX"
    ],
    "geology": "Narrow, steeply folded anticline of Cretaceous limestone pierced by a prominent Tertiary syenite intrusion at Santiago Peak.",
    "summary": "A razor-backed limestone ridge extending southeast from the Del Norte Mountains toward Big Bend National Park, anchored by flat-topped Santiago Peak.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-tarbush flats",
      "Steep limestone sotol-lechuguilla-candelilla slopes",
      "High-elevation scrub oak and pinyon pockets around Santiago Peak"
    ],
    "historical_notes": "Traversed by the Comanche War Trail through Persimmon Gap at the range's southern tip, which now serves as the northern entrance to Big Bend National Park.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mule deer",
      "Mountain lion",
      "Peregrine falcon",
      "Javelina"
    ],
    "public_access": "Southern tip (Persimmon Gap) is inside Big Bend National Park; the main ridge and Santiago Peak are private ranchland.",
    "protected_areas": [
      "Big Bend National Park (southern tip)"
    ]
  },
  {
    "id": "the_solitario",
    "name": "The Solitario",
    "counties": [
      "Presidio",
      "Brewster"
    ],
    "highest_peak": {
      "name": "Solitario Peak",
      "elevation_ft": 4849,
      "elevation_m": 1478,
      "lat": 29.4508,
      "lon": -103.7889
    },
    "notable_secondary_peaks": [
      "Fresno Peak",
      " Tres Cuevas Mountain"
    ],
    "nearest_towns": [
      "Lajitas, TX",
      "Terlingua, TX",
      "Study Butte, TX",
      "Presidio, TX"
    ],
    "geology": "Classic laccolithic dome and collapsed volcanic caldera roughly 9 miles wide, exposing steeply upturned Paleozoic and Cretaceous strata encircled by a jagged rim.",
    "summary": "A circular geological amphitheater in Big Bend Ranch State Park prized by geologists for its textbook structural symmetry and dramatic isolation.",
    "ecological_zones": [
      "Chihuahuan Desert scrub on the interior basin floor",
      "Upturned limestone and novaculite hogback succulent communities",
      "Tinaja and spring-fed desert riparian pockets (cottonwood, seepwillow)"
    ],
    "historical_notes": "Site of early 20th-century mercury prospecting, historic ranching, and Cold War-era seismic monitoring experiments.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mountain lion",
      "Mule deer",
      "Golden eagle",
      "Greater roadrunner",
      "Red-spotted toad"
    ],
    "public_access": "Public access via Big Bend Ranch State Park, accessible by high-clearance 4WD roads, mountain biking, and backcountry hiking trails.",
    "protected_areas": [
      "Big Bend Ranch State Park"
    ]
  },
  {
    "id": "bofecillos_mountains",
    "name": "Bofecillos Mountains",
    "counties": [
      "Presidio"
    ],
    "highest_peak": {
      "name": "Oso Mountain",
      "elevation_ft": 5135,
      "elevation_m": 1565,
      "lat": 29.5167,
      "lon": -103.9833
    },
    "notable_secondary_peaks": [
      "Cienega Mountain",
      "Panther Mountain",
      "sauceda Peak"
    ],
    "nearest_towns": [
      "Presidio, TX",
      "Lajitas, TX",
      "Redford, TX",
      "Terlingua, TX"
    ],
    "geology": "Broad volcanic plateau of Oligocene lavas, tuffs, and volcanic conglomerates deeply carved by canyons draining into the Rio Grande.",
    "summary": "The rugged volcanic heart of Big Bend Ranch State Park, featuring mesas, volcanic necks, natural springs, and spring-fed waterfalls like Madrid Falls.",
    "ecological_zones": [
      "Chihuahuan Desert scrub on southern canyon benches",
      "Desert grassland and sotol-yucca mesas at Sauceda",
      "Lush spring-fed canyon riparian corridors (cottonwood, willow, maidenhair fern)"
    ],
    "historical_notes": "Inhabited by Chisos and Jumano peoples; later home to historic Mexican-American goat and cattle ranches such as Sauceda and Las Cuevas.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mountain lion",
      "Aoudad (introduced)",
      "Zone-tailed hawk",
      "Javelina",
      "Rio Grande cooter"
    ],
    "public_access": "Extensive public access within Big Bend Ranch State Park via Sauceda Ranger Station, backcountry dirt roads, and multi-use trails.",
    "protected_areas": [
      "Big Bend Ranch State Park"
    ]
  },
  {
    "id": "finlay_mountains",
    "name": "Finlay Mountains",
    "counties": [
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Finlay Peak (unnamed high point)",
      "elevation_ft": 5700,
      "elevation_m": 1737,
      "lat": 31.3667,
      "lon": -105.6167
    },
    "notable_secondary_peaks": [
      "Triple Hill"
    ],
    "nearest_towns": [
      "Sierra Blanca, TX",
      "Fort Hancock, TX",
      "Tornillo, TX"
    ],
    "geology": "Domed uplift of Permian and Cretaceous sedimentary strata intruded by Tertiary igneous sills and dikes.",
    "summary": "A low, arid desert range northwest of Sierra Blanca rising above the Hueco Bolson and Diablo Plateau transition.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-tarbush flats",
      "Limestone slope lechuguilla-agave-ocotillo scrub",
      "Sparse grama desert grassland on upper slopes"
    ],
    "historical_notes": "Named for Finlay, a historic Southern Pacific Railroad section station located just south of the range.",
    "notable_wildlife": [
      "Mule deer",
      "Pronghorn",
      "Coyote",
      "Scaled quail",
      "Burrowing owl"
    ],
    "public_access": "Private ranchland and state trust land; visible north of Interstate 10 near Finlay and Fort Hancock.",
    "protected_areas": []
  },
  {
    "id": "malone_mountains",
    "name": "Malone Mountains",
    "counties": [
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Malone Peak (unnamed high point)",
      "elevation_ft": 5050,
      "elevation_m": 1539,
      "lat": 31.2333,
      "lon": -105.5833
    },
    "notable_secondary_peaks": [
      "Gypsum Hills"
    ],
    "nearest_towns": [
      "Sierra Blanca, TX",
      "Fort Hancock, TX"
    ],
    "geology": "Tightly folded and thrust-faulted Jurassic and Cretaceous marine limestones, shales, and thick gypsum beds\u2014rare Jurassic outcrops in Texas.",
    "summary": "A compact, heavily folded ridge between Finlay and Sierra Blanca notable for exposing some of the few Jurassic-age rocks in Texas.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-mesquite scrub",
      "Gypsophilous plant communities on gypsum outcrops",
      "Arid limestone ridge agave-sotol scrub"
    ],
    "historical_notes": "Studied since the 1890s for unique Jurassic marine fossils; gypsum deposits along the range have been quarried for commercial use.",
    "notable_wildlife": [
      "Mule deer",
      "Kit fox",
      "Black-tailed jackrabbit",
      "Greater roadrunner",
      "Western diamondback rattlesnake"
    ],
    "public_access": "Private ranchland and active quarry areas; visible directly south of Interstate 10 west of Sierra Blanca.",
    "protected_areas": []
  },
  {
    "id": "rosillos_mountains",
    "name": "Rosillos Mountains",
    "counties": [
      "Brewster"
    ],
    "highest_peak": {
      "name": "Rosillo Peak",
      "elevation_ft": 5420,
      "elevation_m": 1652,
      "lat": 29.5358,
      "lon": -103.2422
    },
    "notable_secondary_peaks": [
      "Chalk Draw"
    ],
    "nearest_towns": [
      "Marathon, TX",
      "Study Butte, TX",
      "Terlingua, TX"
    ],
    "geology": "Large Tertiary basaltic-syenite laccolithic intrusion weathered into reddish-gray boulder slopes and rounded peaks.",
    "summary": "A striking, isolated volcanic range immediately north of Big Bend National Park whose name means 'roan-colored' in Spanish for its reddish rock hues.",
    "ecological_zones": [
      "Chihuahuan Desert creosote-lechuguilla flats",
      "Igneous boulder slope sotol-ocotillo-agave scrub",
      "High-elevation desert grassland and scrub oak pockets"
    ],
    "historical_notes": "Acquired through conservation partnerships in the 1990s (Harte Ranch addition) to expand Big Bend National Park's northern ecological corridor.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Mountain lion",
      "Golden eagle",
      "Javelina"
    ],
    "public_access": "Partially within Big Bend National Park (Harte Ranch section) offering primitive backcountry hiking; northern slopes remain private.",
    "protected_areas": [
      "Big Bend National Park"
    ]
  },
  {
    "id": "barilla_mountains",
    "name": "Barilla Mountains",
    "counties": [
      "Jeff Davis",
      "Reeves",
      "Pecos"
    ],
    "highest_peak": {
      "name": "Barilla Peak (unnamed high point)",
      "elevation_ft": 5560,
      "elevation_m": 1695,
      "lat": 30.8,
      "lon": -103.65
    },
    "notable_secondary_peaks": [
      "Sevenmile Mesa"
    ],
    "nearest_towns": [
      "Balmorhea, TX",
      "Fort Davis, TX",
      "Fort Stockton, TX",
      "Toyahvale, TX"
    ],
    "geology": "Northeastern volcanic extension of the Davis Mountains composed of Oligocene ash-flow tuffs, basalt flows, and tuffaceous sandstones.",
    "summary": "A rugged volcanic mesa and ridge system east of Balmorhea overlooking Toyah Basin and the historic San Solomon Springs.",
    "ecological_zones": [
      "Chihuahuan Desert scrub and mesquite-grassland flats",
      "Volcanic rimrock sotol-lechuguilla-yucca communities",
      "Juniper-oak draws on higher northern slopes"
    ],
    "historical_notes": "Named for barilla (saltwort/alkali plants) growing in nearby saline basins; overlooks the historic irrigated farming oasis of Balmorhea.",
    "notable_wildlife": [
      "Mule deer",
      "Pronghorn",
      "Javelina",
      "Golden eagle",
      "Scaled quail"
    ],
    "public_access": "Private ranchland; visible south of Interstate 10 between Balmorhea and Fort Stockton.",
    "protected_areas": []
  },
  {
    "id": "rustler_hills",
    "name": "Rustler Hills",
    "counties": [
      "Culberson"
    ],
    "highest_peak": {
      "name": "Rustler Hills high point",
      "elevation_ft": 4450,
      "elevation_m": 1356,
      "lat": 31.65,
      "lon": -104.15
    },
    "notable_secondary_peaks": [
      "Castile Hills"
    ],
    "nearest_towns": [
      "Orla, TX",
      "Mentone, TX",
      "Pecos, TX",
      "Pine Springs, TX"
    ],
    "geology": "Low cuesta and karstic hills formed of Permian Rustler Formation dolomites, limestones, and Castile Formation gypsum with extensive sinkholes and caves.",
    "summary": "An arid, gypsum-karst hill range between the Delaware Mountains and the Pecos River renowned for sulfur deposits and deep gypsum caves.",
    "ecological_zones": [
      "Gypsophilous desert scrub (gypseous grama, hairy coldenia, Mormon tea)",
      "Creosote-tarbush gravel flats",
      "Subterranean karst cave microhabitats"
    ],
    "historical_notes": "Site of historic native sulfur mining districts (Culberson Mine) and early Pecos Valley ranching.",
    "notable_wildlife": [
      "Pronghorn",
      "Mule deer",
      "Cave myotis bat",
      "Burrowing owl",
      "Western diamondback rattlesnake"
    ],
    "public_access": "Private ranchland and oil/gas lease land; crossed by Texas Ranch Road 652 west of Orla.",
    "protected_areas": []
  },
  {
    "id": "cienega_mountains",
    "name": "Cienega Mountains",
    "counties": [
      "Presidio"
    ],
    "highest_peak": {
      "name": "Cienega Mountain",
      "elevation_ft": 5227,
      "elevation_m": 1593,
      "lat": 29.7819,
      "lon": -104.2214
    },
    "notable_secondary_peaks": [
      "Bandera Mesa",
      " Cerro de la Cruz"
    ],
    "nearest_towns": [
      "Shafter, TX",
      "Presidio, TX",
      "Marfa, TX"
    ],
    "geology": "Tertiary rhyolitic and syenitic intrusions piercing Cretaceous limestones along the eastern flank of the Chinati Mountains.",
    "summary": "A cluster of steep, conical volcanic peaks south of Marfa named for the natural desert marshes ('ci\u00e9negas') fed by springs at their base.",
    "ecological_zones": [
      "Spring-fed desert wetland (ci\u00e9nega) with sedges, rushes, and cottonwoods",
      "Desert grassland and sotol-yucca foothills",
      "Rocky igneous slope scrub oak and one-seed juniper"
    ],
    "historical_notes": "Sustained historic ranching settlements and travelers along the Marfa-Presidio corridor thanks to reliable perennial springs.",
    "notable_wildlife": [
      "Mule deer",
      "Javelina",
      "Vermilion flycatcher",
      "Golden eagle",
      "Gray fox"
    ],
    "public_access": "Private ranchland; clearly visible along US Highway 67 between Marfa and Presidio.",
    "protected_areas": []
  },
  {
    "id": "indio_mountains",
    "name": "Indio Mountains",
    "counties": [
      "Hudspeth"
    ],
    "highest_peak": {
      "name": "Indio Peak (unnamed high point)",
      "elevation_ft": 5240,
      "elevation_m": 1597,
      "lat": 30.7833,
      "lon": -105.0167
    },
    "notable_secondary_peaks": [
      "Squaw Peak",
      "Red Bull Spring"
    ],
    "nearest_towns": [
      "Van Horn, TX",
      "Sierra Blanca, TX",
      "Indian Hot Springs, TX"
    ],
    "geology": "Faulted and folded Cretaceous sandstones, conglomerates, and limestones forming a rugged southern extension of the Eagle Mountains toward the Rio Grande.",
    "summary": "An ultra-remote, arid desert range overlooking the Rio Grande gorge in southern Hudspeth County, serving as an ecological field research station.",
    "ecological_zones": [
      "Hyper-arid Chihuahuan Desert scrub (creosote, ocotillo, lechuguilla, resurrection plant)",
      "Desert arroyo riparian scrub (apache plume, desert willow, mesquite)",
      "Rocky limestone ridge succulent communities"
    ],
    "historical_notes": "Contains numerous Indigenous lithic scatters, bedrock mortars, and historic frontier trail remnants near the Rio Grande.",
    "notable_wildlife": [
      "Desert bighorn sheep",
      "Mountain lion",
      "Mule deer",
      "Trans-Pecos rat snake",
      "Gila monster (rare/historical)",
      "Greater roadrunner"
    ],
    "public_access": "Largely managed by the University of Texas at El Paso (Indio Mountains Research Station) for academic research and educational trips; closed to general public drop-in access.",
    "protected_areas": [
      "Indio Mountains Research Station (UTEP)"
    ]
  }
],

    STORAGE_KEYS: {
      VISITED: "wtx_visited_ids",
      FAVORITES: "wtx_hearted_ids",
      NOTES: "wtx_notes",
      APPEARANCE: "wtx_appearance_mode",
      VENDOR: "wtx_vendor_theme",
      USER: "wtx_user",
      AUTH_SESSION: "wtx_authenticated",
      TWO_FACTOR: "wtx_two_factor",
      CUSTOM_RANGES: "wtx_custom_ranges"
    },

    computeInitials(nameStr) {
      const clean = String(nameStr || "WTM Enthusiast").trim();
      if (!clean || clean === "WTM Enthusiast") return "WE";
      if (clean === "WTM Admin") return "WA";
      const parts = clean.split(/\s+/).filter(Boolean);
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[1][0]).toUpperCase();
    },

    computeRangeInitials(rangeName) {
      const words = String(rangeName || "WT")
        .replace(/^The\s+/i, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (words.length === 0) return "WT";
      if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
      return (words[0][0] + words[1][0]).toUpperCase();
    }
  },

  construct() {
    super();

    this.__ranges = villeuiapp.data.LocalData.RANGES.slice();
    this._loadFromLocalStorage();
  },

  events: {
    /** Fired when visitedIds, favoriteIds, notes, or ranges change. */
    changeData: "qx.event.type.Event",
    /** Fired when user profile (name/email/initials) or 2FA config changes. */
    changeUser: "qx.event.type.Event"
  },

  properties: {
    userName: {
      check: "String",
      init: "WTM Enthusiast",
      event: "changeUserName"
    },

    userEmail: {
      check: "String",
      init: "wtxmnts@villeui.com",
      event: "changeUserEmail"
    },

    userInitials: {
      check: "String",
      init: "WE",
      event: "changeUserInitials"
    },

    twoFactorEnabled: {
      check: "Boolean",
      init: false,
      event: "changeTwoFactorEnabled"
    },

    twoFactorPhone: {
      check: "String",
      init: "",
      event: "changeTwoFactorPhone"
    },

    appearanceMode: {
      check: ["light", "dark", "system"],
      init: "dark",
      apply: "_applyAppearanceMode",
      event: "changeAppearanceMode"
    },

    vendorTheme: {
      check: ["ville", "fluent", "clean", "clean-classic", "clean-raised", "carbon", "mui", "mantine", "obsidian", "shadcn"],
      init: "ville",
      apply: "_applyVendorTheme",
      event: "changeVendorTheme"
    }
  },

  members: {
    __ranges: null,
    __visitedIds: null,
    __favoriteIds: null,
    __notes: null,

    _readJson(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },

    _writeJson(key, val) {
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    },

    _loadFromLocalStorage() {
      const KEYS = villeuiapp.data.LocalData.STORAGE_KEYS;
      const savedUser = this._readJson(KEYS.USER, {
        name: "WTM Enthusiast",
        email: "wtxmnts@villeui.com",
        initials: "WE"
      });
      if (savedUser && savedUser.name) {
        if (savedUser.name === "West Texas Mountains Enthusiast") {
          savedUser.name = "WTM Enthusiast";
          this._writeJson(KEYS.USER, savedUser);
        }
        this.setUserName(savedUser.name);
        this.setUserEmail(savedUser.email || "wtxmnts@villeui.com");
        this.setUserInitials(
          savedUser.initials || villeuiapp.data.LocalData.computeInitials(savedUser.name)
        );
      }

      const saved2fa = this._readJson(KEYS.TWO_FACTOR, {
        enabled: false,
        phone: ""
      });
      if (saved2fa && typeof saved2fa === "object") {
        this.setTwoFactorEnabled(Boolean(saved2fa.enabled));
        this.setTwoFactorPhone(String(saved2fa.phone || ""));
      }

      const savedRanges = this._readJson(KEYS.CUSTOM_RANGES, null);
      if (Array.isArray(savedRanges) && savedRanges.length > 0) {
        this.__ranges = savedRanges;
      }

      const vis = this._readJson(KEYS.VISITED, []);
      this.__visitedIds = Array.isArray(vis) ? vis : [];

      const favs = this._readJson(KEYS.FAVORITES, []);
      this.__favoriteIds = Array.isArray(favs) ? favs : [];

      const defaultNotes = this.getDefaultSeedNotes();
      const loadedNotes = this._readJson(KEYS.NOTES, null);
      if (Array.isArray(loadedNotes)) {
        let migratedNotes = false;
        this.__notes = loadedNotes.map((n) => {
          if (n && n.authorName === "West Texas Mountains Enthusiast") {
            migratedNotes = true;
            return Object.assign({}, n, { authorName: "WTM Enthusiast" });
          }
          return n;
        });
        if (migratedNotes) {
          this._writeJson(KEYS.NOTES, this.__notes);
        }
      } else {
        this.__notes = defaultNotes;
        this._writeJson(KEYS.NOTES, this.__notes);
      }

      try {
        const savedMode = window.localStorage.getItem(KEYS.APPEARANCE);
        if (savedMode === "light" || savedMode === "dark" || savedMode === "system") {
          this.setAppearanceMode(savedMode);
        }
        const savedVendor = window.localStorage.getItem(KEYS.VENDOR);
        if (
          savedVendor &&
          ["ville", "fluent", "clean", "clean-classic", "clean-raised", "carbon", "mui", "mantine", "obsidian", "shadcn"].includes(
            savedVendor
          )
        ) {
          this.setVendorTheme(savedVendor);
        }
      } catch (_) {}
    },

    getDefaultSeedNotes() {
      const author = this.getUserName() || "WTM Enthusiast";
      return [
        {
          id: "note-seed-1",
          rangeId: "guadalupe_mountains",
          rangeName: "Guadalupe Mountains",
          authorName: author,
          date: "12/1/2026",
          text: "Summited Guadalupe Peak (8,751 ft) via the Pine Springs trail. Views of El Capitan's Permian reef limestone escarpment at sunrise were unforgettable."
        },
        {
          id: "note-seed-2",
          rangeId: "chisos_mountains",
          rangeName: "Chisos Mountains",
          authorName: author,
          date: "12/1/2026",
          text: "Hiked the South Rim and Emory Peak loop inside Big Bend National Park. Spotted a Carmen Mountains white-tailed deer in Boot Canyon."
        },
        {
          id: "note-seed-3",
          rangeId: "davis_mountains",
          rangeName: "Davis Mountains",
          authorName: author,
          date: "12/1/2026",
          text: "Explored Davis Mountains State Park and checked out the sky-island ponderosa pine groves along the Scenic Loop toward McDonald Observatory."
        }
      ];
    },

    setRanges(ranges) {
      if (Array.isArray(ranges) && ranges.length > 0) {
        this.__ranges = ranges.slice();
        this.fireEvent("changeData");
      }
    },

    getRanges() {
      return this.__ranges;
    },

    getRangeById(rangeId) {
      return (
        this.__ranges.find((r) => r.id === rangeId) ||
        this.__ranges.find((r) => r.name === rangeId) ||
        this.__ranges[0] ||
        null
      );
    },

    getVisitedIds() {
      return this.__visitedIds.slice();
    },

    isVisited(rangeId) {
      return this.__visitedIds.includes(rangeId);
    },

    markVisited(rangeId) {
      if (!rangeId) return;
      if (!this.__visitedIds.includes(rangeId)) {
        this.__visitedIds.push(rangeId);
        this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.VISITED, this.__visitedIds);
        this.fireEvent("changeData");
      }
    },

    toggleVisited(rangeId) {
      if (!rangeId) return;
      const idx = this.__visitedIds.indexOf(rangeId);
      if (idx >= 0) {
        this.__visitedIds.splice(idx, 1);
      } else {
        this.__visitedIds.push(rangeId);
      }
      this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.VISITED, this.__visitedIds);
      this.fireEvent("changeData");
    },

    getFavoriteIds() {
      return this.__favoriteIds.slice();
    },

    isFavorite(rangeId) {
      return this.__favoriteIds.includes(rangeId);
    },

    toggleFavorite(rangeId) {
      if (!rangeId) return;
      const idx = this.__favoriteIds.indexOf(rangeId);
      if (idx >= 0) {
        this.__favoriteIds.splice(idx, 1);
      } else {
        this.__favoriteIds.push(rangeId);
      }
      this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.FAVORITES, this.__favoriteIds);
      this.fireEvent("changeData");
    },

    getNotes() {
      return this.__notes.slice();
    },

    getNotesForRange(rangeId) {
      return this.__notes.filter((n) => n.rangeId === rangeId);
    },

    addNote(rangeId, text) {
      const cleanText = String(text || "").trim();
      if (!cleanText) return null;
      const rangeObj = this.getRangeById(rangeId);
      const now = new Date();
      const dateStr = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const newNote = {
        id: `note-${Date.now()}`,
        rangeId: rangeObj ? rangeObj.id : rangeId,
        rangeName: rangeObj ? rangeObj.name : "West Texas Range",
        authorName: this.getUserName(),
        date: dateStr,
        text: cleanText
      };
      this.__notes.unshift(newNote);
      this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.NOTES, this.__notes);
      try {
        villeuiapp.data.IndexDB.getInstance().saveNote(newNote);
      } catch (_) {}
      this.fireEvent("changeData");
      return newNote;
    },

    updateUserProfile(name, email) {
      const cleanName = String(name || "").trim() || "WTM Enthusiast";
      const cleanEmail = String(email || "").trim() || "wtxmnts@villeui.com";
      const initials = villeuiapp.data.LocalData.computeInitials(cleanName);
      this.setUserName(cleanName);
      this.setUserEmail(cleanEmail);
      this.setUserInitials(initials);
      this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.USER, {
        name: cleanName,
        email: cleanEmail,
        initials
      });
      this.fireEvent("changeUser");
    },

    isTwoFactorEnabled() {
      return Boolean(this.getTwoFactorEnabled());
    },

    setTwoFactorConfig(enabled, phone) {
      const isEn = Boolean(enabled);
      const cleanPhone = String(phone || "").trim();
      this.setTwoFactorEnabled(isEn);
      this.setTwoFactorPhone(cleanPhone);
      this._writeJson(villeuiapp.data.LocalData.STORAGE_KEYS.TWO_FACTOR, {
        enabled: isEn,
        phone: cleanPhone
      });
      this.fireEvent("changeUser");
    },

    isAdminUser() {
      const name = String(this.getUserName() || "").toLowerCase();
      const email = String(this.getUserEmail() || "").toLowerCase();
      return (
        name === "wtm admin" ||
        email === "admin@villeui.com" ||
        name.includes("admin")
      );
    },

    updateRangeAdminFields(rangeId, fields) {
      if (!rangeId || !fields) return false;
      const idx = this.__ranges.findIndex((r) => r.id === rangeId);
      if (idx < 0) return false;
      const target = Object.assign({}, this.__ranges[idx]);
      target.highest_peak = Object.assign({}, target.highest_peak || {});
      if (fields.name !== undefined) target.name = String(fields.name).trim();
      if (fields.peakName !== undefined) {
        target.highest_peak.name = String(fields.peakName).trim();
      }
      if (fields.elevationFt !== undefined && Number.isFinite(fields.elevationFt)) {
        target.highest_peak.elevation_ft = fields.elevationFt;
        target.highest_peak.elevation_m = Math.round(fields.elevationFt * 0.3048);
      }
      const pubAcc =
        fields.publicAccess !== undefined ? fields.publicAccess : fields.access;
      if (pubAcc !== undefined) {
        target.public_access = String(pubAcc).trim();
      }
      this.__ranges[idx] = target;
      this._writeJson(
        villeuiapp.data.LocalData.STORAGE_KEYS.CUSTOM_RANGES,
        this.__ranges
      );
      this.fireEvent("changeData");
      return true;
    },

    resetAccountData() {
      const KEYS = villeuiapp.data.LocalData.STORAGE_KEYS;
      this.__visitedIds = [];
      this.__favoriteIds = [];
      this.setUserName("WTM Enthusiast");
      this.setUserEmail("wtxmnts@villeui.com");
      this.setUserInitials("WE");
      this.setTwoFactorEnabled(false);
      this.setTwoFactorPhone("");
      this.__notes = this.getDefaultSeedNotes();
      this._writeJson(KEYS.VISITED, this.__visitedIds);
      this._writeJson(KEYS.FAVORITES, this.__favoriteIds);
      this._writeJson(KEYS.NOTES, this.__notes);
      this._writeJson(KEYS.TWO_FACTOR, { enabled: false, phone: "" });
      this._writeJson(KEYS.USER, {
        name: "WTM Enthusiast",
        email: "wtxmnts@villeui.com",
        initials: "WE"
      });
      this.fireEvent("changeUser");
      this.fireEvent("changeData");
    },

    /**
     * Profile-similarity recommender: once the user has visited >= 3 ranges,
     * recommends the closest unvisited mountain range based on peak elevation,
     * shared ecological zones, shared counties, and geological profile.
     */
    computeRecommendedRange() {
      if (this.__visitedIds.length < 3) return null;

      const visitedSet = new Set(this.__visitedIds);
      const favSet = new Set(this.__favoriteIds);
      const profileRanges = this.__ranges.filter(
        (r) => visitedSet.has(r.id) || favSet.has(r.id)
      );
      const unvisitedRanges = this.__ranges.filter((r) => !visitedSet.has(r.id));
      if (unvisitedRanges.length === 0 || profileRanges.length === 0) return null;

      let weightedElevationSum = 0;
      let totalWeight = 0;
      const zoneWeights = new Map();
      const countyWeights = new Map();
      const geoTokens = new Map();

      for (const r of profileRanges) {
        const w = favSet.has(r.id) ? 1.6 : 1.0;
        const elev = (r.highest_peak && r.highest_peak.elevation_ft) || 5500;
        weightedElevationSum += elev * w;
        totalWeight += w;

        for (const z of r.ecological_zones || []) {
          zoneWeights.set(z, (zoneWeights.get(z) || 0) + w);
        }
        for (const c of r.counties || []) {
          countyWeights.set(c, (countyWeights.get(c) || 0) + w);
        }
        const words = String(r.geology || "")
          .toLowerCase()
          .split(/[^a-z]+/)
          .filter((tok) => tok.length > 4);
        for (const tok of words) {
          geoTokens.set(tok, (geoTokens.get(tok) || 0) + w);
        }
      }

      const targetElevation = totalWeight > 0 ? weightedElevationSum / totalWeight : 6000;

      let bestRange = null;
      let bestScore = -Infinity;
      let bestReasons = [];

      for (const cand of unvisitedRanges) {
        let score = 0;
        const reasons = [];

        const candElev = (cand.highest_peak && cand.highest_peak.elevation_ft) || 5500;
        const elevDiff = Math.abs(candElev - targetElevation);
        const elevScore = Math.max(0, 10 - elevDiff / 350);
        score += elevScore;
        if (elevDiff <= 900) {
          reasons.push(`similar peak elevation (${candElev.toLocaleString()} ft)`);
        }

        let sharedZones = 0;
        for (const z of cand.ecological_zones || []) {
          if (zoneWeights.has(z)) {
            score += zoneWeights.get(z) * 2.2;
            sharedZones++;
          }
        }
        if (sharedZones > 0) {
          reasons.push(`${sharedZones} matching ecological zone${sharedZones > 1 ? "s" : ""}`);
        }

        for (const c of cand.counties || []) {
          if (countyWeights.has(c)) {
            score += countyWeights.get(c) * 2.5;
            reasons.push(`${c} County corridor`);
            break;
          }
        }

        const candWords = String(cand.geology || "")
          .toLowerCase()
          .split(/[^a-z]+/)
          .filter((tok) => tok.length > 4);
        let geoHits = 0;
        for (const tok of candWords) {
          if (geoTokens.has(tok)) {
            score += 0.45;
            geoHits++;
          }
        }
        if (geoHits >= 2) {
          reasons.push("matching volcanic/limestone geology");
        }

        if (score > bestScore) {
          bestScore = score;
          bestRange = cand;
          bestReasons = reasons.slice(0, 2);
        }
      }

      return bestRange
        ? {
            range: bestRange,
            reasonText:
              bestReasons.length > 0
                ? `Matched by ${bestReasons.join(" & ")}.`
                : "Closest match to your visited and favorite Trans-Pecos profile."
          }
        : null;
    },

    _applyAppearanceMode(value) {
      try {
        window.localStorage.setItem(
          villeuiapp.data.LocalData.STORAGE_KEYS.APPEARANCE,
          value
        );
      } catch (_) {}
      let effectiveScheme = value;
      if (value === "system") {
        const prefersDark =
          typeof window !== "undefined" &&
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;
        effectiveScheme = prefersDark ? "dark" : "light";
      }
      const app = qx.core.Init.getApplication && qx.core.Init.getApplication();
      if (app && typeof app.setColorScheme === "function") {
        app.setColorScheme(effectiveScheme);
      } else {
        ville.ui.theme.manager.Meta.getInstance().setColorScheme(effectiveScheme);
      }
    },

    _applyVendorTheme(value) {
      try {
        window.localStorage.setItem(
          villeuiapp.data.LocalData.STORAGE_KEYS.VENDOR,
          value
        );
      } catch (_) {}
      const app = qx.core.Init.getApplication && qx.core.Init.getApplication();
      if (app && typeof app.setVendorTheme === "function") {
        app.setVendorTheme(value);
      } else {
        ville.ui.theme.manager.Meta.getInstance().setVendorTheme(value);
      }
    }
  }
});
