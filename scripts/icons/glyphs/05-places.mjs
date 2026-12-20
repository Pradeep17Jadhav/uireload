/** Places, buildings, transport, food and everyday life. */
import { F, G, K, KF, L, S, circle, dot, ellipse, g, line, poly, rect } from "../lib.mjs";

const wheel = (cx, cy) => circle(cx, cy, 1.9);

export default [
  g(
    "Home",
    [S("M4 10.2 12 3.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19Z")],
    ["Home", "House", "Cottage"]
  ),
  g(
    "HomeWork",
    [
      S("M2.5 11 8.5 6l6 5v8.5a1 1 0 0 1-1 1H11V16H6v4.5H3.5a1 1 0 0 1-1-1Z"),
      L("M11 4.5V4a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1v15.5a1 1 0 0 1-1 1h-3"),
      F(dot(15.5, 7, 0.9)),
      F(dot(18.5, 7, 0.9)),
      F(dot(18.5, 11, 0.9)),
      F(dot(18.5, 15, 0.9)),
    ],
    ["HomeWork"]
  ),
  g(
    "Apartment",
    [
      S(rect(3.5, 3, 11, 18, 1.5)),
      S(rect(14.5, 9, 6, 12, 1.5)),
      G(line(14.5, 9.5, 14.5, 21)),
      KF(dot(7, 7, 0.9)),
      KF(dot(11, 7, 0.9)),
      KF(dot(7, 11, 0.9)),
      KF(dot(11, 11, 0.9)),
      KF(dot(7, 15, 0.9)),
      KF(dot(11, 15, 0.9)),
      KF(dot(17.5, 13, 0.9)),
      KF(dot(17.5, 16.5, 0.9)),
    ],
    ["Apartment", "LocationCity"]
  ),
  g(
    "Hospital",
    [S(rect(3.5, 3.5, 17, 17, 2.5)), K(line(12, 7.5, 12, 16.5)), K(line(7.5, 12, 16.5, 12))],
    ["LocalHospital", "MedicalInformation"]
  ),
  g(
    "MedicalKit",
    [
      S(rect(3, 7, 18, 13, 2.2)),
      L("M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7"),
      K(line(12, 10.5, 12, 16.5)),
      K(line(9, 13.5, 15, 13.5)),
    ],
    ["MedicalServices", "HealthAndSafety"]
  ),
  g(
    "Pill",
    [
      S("M8.6 20.1a4.95 4.95 0 0 1-7-7l7.3-7.3a4.95 4.95 0 0 1 7 7Z"),
      K(line(5.2, 9.5, 12.5, 16.8)),
      L(circle(18, 16.5, 4)),
      L(line(15.2, 19.3, 20.8, 13.7)),
    ],
    ["Medication", "Vaccines"]
  ),
  g(
    "School",
    [
      S(poly(12, 4, 22, 9, 12, 14, 2, 9)),
      L("M6 11v4.5c0 1.7 2.7 3.5 6 3.5s6-1.8 6-3.5V11"),
      L(line(22, 9, 22, 15)),
    ],
    ["School"]
  ),
  g(
    "Temple",
    [
      S(poly(12, 2.5, 15, 7, 9, 7)),
      S(rect(7, 7, 10, 4, 0.6)),
      S(rect(5, 11, 14, 3, 0.6)),
      L(line(6, 14, 6, 20.5)),
      L(line(18, 14, 18, 20.5)),
      S("M10 20.5V17a2 2 0 0 1 4 0v3.5Z"),
      L(line(3.5, 20.5, 20.5, 20.5)),
    ],
    ["TempleHindu", "TempleBuddhist", "Church", "Mosque"]
  ),
  g(
    "Hotel",
    [
      L(line(3, 5, 3, 20)),
      L(line(3, 16, 21, 16)),
      L(line(21, 20, 21, 12.5)),
      S(circle(7.5, 10.5, 2.2)),
      S("M11.5 8h6a3.5 3.5 0 0 1 3.5 3.5V13h-9.5Z"),
    ],
    ["Hotel", "Bed", "KingBed"]
  ),
  g(
    "Seat",
    [
      L("M6 4v9a3 3 0 0 0 3 3h6l3 5"),
      S(rect(4, 3, 4, 7, 2)),
      L(line(9, 12, 15, 12)),
      L(line(8, 20.5, 18, 20.5)),
    ],
    ["AirlineSeatReclineNormal", "EventSeat"]
  ),
  g(
    "Chair",
    [
      S(rect(6, 3, 12, 9, 2)),
      S(rect(4.5, 12, 15, 4, 1.4)),
      L(line(6.5, 16, 6.5, 21)),
      L(line(17.5, 16, 17.5, 21)),
    ],
    ["Chair", "Weekend"]
  ),
  g(
    "Fridge",
    [
      S(rect(5, 2.5, 14, 19, 2.2)),
      K(line(5, 9, 19, 9)),
      K(line(8.5, 5, 8.5, 6.5)),
      K(line(8.5, 12, 8.5, 15)),
    ],
    ["Kitchen"]
  ),
  g(
    "Laundry",
    [
      S(rect(4, 2.5, 16, 19, 2.2)),
      K(circle(12, 13.5, 4.5)),
      KF(dot(7.5, 6, 0.9)),
      KF(dot(10.5, 6, 0.9)),
    ],
    ["LocalLaundryService"]
  ),
  g(
    "Faucet",
    [
      S(rect(4, 6, 10, 4, 1)),
      L("M14 8h3a3 3 0 0 1 3 3v1.5"),
      L(line(9, 3, 9, 6)),
      L(line(6.5, 3, 11.5, 3)),
      L("M20 15.5c0 1.2-.9 2-1.5 2.5M20 15.5c0 1.2.9 2 1.5 2.5"),
      L(line(4, 14, 14, 14)),
    ],
    ["Plumbing"]
  ),
  g(
    "Build",
    [
      S(
        "M14.5 3.3a5 5 0 0 0-5.4 6.6L3.6 15.4a2.1 2.1 0 0 0 3 3l5.5-5.5a5 5 0 0 0 6.6-5.4l-3 3-2.7-.5-.5-2.7Z"
      ),
    ],
    ["Build", "Handyman"]
  ),
  g(
    "Construction",
    [
      S(poly(12, 3.5, 20, 19.5, 4, 19.5)),
      K(line(9.3, 9.5, 14.7, 9.5)),
      K(line(7.3, 14, 16.7, 14)),
      L(line(2.5, 20.5, 21.5, 20.5)),
    ],
    ["Construction", "Engineering"]
  ),
  g(
    "Car",
    [
      S(
        "M5.5 10.5l1.6-4.3A2 2 0 0 1 9 5h6a2 2 0 0 1 1.9 1.2l1.6 4.3a2.5 2.5 0 0 1 2 2.5V17a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-4a2.5 2.5 0 0 1 2-2.5Z"
      ),
      K(line(5.5, 10.5, 18.5, 10.5)),
      KF(dot(7.5, 14, 1.2)),
      KF(dot(16.5, 14, 1.2)),
      L(line(6, 18, 6, 20)),
      L(line(18, 18, 18, 20)),
    ],
    ["DirectionsCar", "TimeToLeave", "Commute"]
  ),
  g(
    "Taxi",
    [
      S(
        "M5.5 11l1.6-4.3A2 2 0 0 1 9 5.5h6a2 2 0 0 1 1.9 1.2l1.6 4.3a2.5 2.5 0 0 1 2 2.5V17a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-3.5a2.5 2.5 0 0 1 2-2.5Z"
      ),
      S(rect(9.5, 2.5, 5, 2.5, 0.6)),
      K(line(5.5, 11, 18.5, 11)),
      KF(dot(7.5, 14.5, 1.2)),
      KF(dot(16.5, 14.5, 1.2)),
      L(line(6, 18, 6, 20)),
      L(line(18, 18, 18, 20)),
    ],
    ["LocalTaxi"]
  ),
  g(
    "Bus",
    [
      S(rect(4.5, 3, 15, 15, 2.5)),
      K(line(4.5, 11, 19.5, 11)),
      K(line(8, 6, 16, 6)),
      KF(dot(8, 14.5, 1.1)),
      KF(dot(16, 14.5, 1.1)),
      L(line(7, 18, 7, 20.5)),
      L(line(17, 18, 17, 20.5)),
    ],
    ["DirectionsBus", "AirportShuttle"]
  ),
  g(
    "Train",
    [
      S(rect(5, 2.5, 14, 15, 3)),
      K(rect(8, 6, 8, 4.5, 0.8)),
      KF(dot(8.6, 14, 1.1)),
      KF(dot(15.4, 14, 1.1)),
      L(line(8, 17.5, 5.5, 21)),
      L(line(16, 17.5, 18.5, 21)),
    ],
    ["Train", "DirectionsRailway"]
  ),
  g(
    "Subway",
    [
      S(rect(6, 2.5, 12, 15, 3)),
      K(line(6, 10, 18, 10)),
      KF(dot(9, 13.5, 1.1)),
      KF(dot(15, 13.5, 1.1)),
      L(line(8.5, 17.5, 6, 21)),
      L(line(15.5, 17.5, 18, 21)),
      L(line(7.2, 20, 16.8, 20)),
    ],
    ["Subway", "DirectionsSubway"]
  ),
  g(
    "Truck",
    [
      S(rect(2, 5.5, 12, 10.5, 1.4)),
      S("M14 9h3.8l3.2 3.5V16h-7Z"),
      G(circle(7, 18, 2.6)),
      G(circle(17, 18, 2.6)),
      S(wheel(7, 18)),
      S(wheel(17, 18)),
    ],
    ["LocalShipping", "Agriculture"]
  ),
  g(
    "Delivery",
    [
      S(rect(3, 5, 7, 6, 1)),
      L("M4.5 15.5h8l3-7h3l2.5 7"),
      S(circle(6, 17.5, 2.3)),
      S(circle(18.5, 17.5, 2.3)),
      L(line(15.5, 8.5, 14, 4.5, 12, 4.5)),
    ],
    ["DeliveryDining"]
  ),
  g(
    "Motorcycle",
    [
      S(circle(5.5, 16, 3)),
      S(circle(18.5, 16, 3)),
      L("M5.5 16l4-5.5h6l3 5.5M13 6.5h2.5l1.5 4M8 10.5h3"),
    ],
    ["TwoWheeler", "Moped", "ElectricScooter"]
  ),
  g(
    "Bicycle",
    [
      L(circle(5.5, 16, 3.5)),
      L(circle(18.5, 16, 3.5)),
      L(line(5.5, 16, 9.5, 8.5, 15.5, 8.5, 18.5, 16)),
      L(line(9.5, 8.5, 12.5, 16, 15.5, 8.5)),
      L(line(8, 6, 11, 6)),
    ],
    ["DirectionsBike", "PedalBike"]
  ),
  g(
    "Flight",
    [
      S(
        "M21 15.5v-1.8l-7.5-4.6V4a1.5 1.5 0 0 0-3 0v5.1L3 13.7v1.8l7.5-2.3v4.9l-2 1.5v1.4l3.5-1 3.5 1v-1.4l-2-1.5v-4.9Z"
      ),
    ],
    ["Flight", "AirplanemodeActive", "AirplaneTicket"]
  ),
  g(
    "Fuel",
    [
      S("M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 14 5v15.5Z"),
      K(rect(7, 6, 5, 4, 0.6)),
      L("M14 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5"),
      L(line(3.5, 20.5, 15.5, 20.5)),
    ],
    ["LocalGasStation", "EvStation"]
  ),
  g(
    "Location",
    [S("M12 21.5s-7-6.1-7-11.5a7 7 0 0 1 14 0c0 5.4-7 11.5-7 11.5Z"), K(circle(12, 10, 2.5))],
    ["LocationOn", "Place", "Room"]
  ),
  g(
    "Map",
    [
      S(poly(3, 5.5, 9, 3.5, 15, 5.5, 21, 3.5, 21, 18.5, 15, 20.5, 9, 18.5, 3, 20.5)),
      K(line(9, 3.5, 9, 18.5)),
      K(line(15, 5.5, 15, 20.5)),
    ],
    ["Map"]
  ),
  g(
    "Explore",
    [S(circle(12, 12, 9)), KF(poly(15.5, 8.5, 13.5, 13.5, 8.5, 15.5, 10.5, 10.5))],
    ["Explore"]
  ),
  g(
    "Route",
    [
      S(circle(6, 18, 2.5)),
      S(circle(18, 6, 2.5)),
      L("M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"),
    ],
    ["Route", "Directions"]
  ),
  g(
    "Restaurant",
    [L("M6.5 3v5.5a2.5 2.5 0 0 0 5 0V3M9 3v18"), S("M17 3c-2 1-3 3.5-3 6.5V14h3v7")],
    ["Restaurant", "LocalDining", "RestaurantMenu", "Fastfood"]
  ),
  g(
    "Coffee",
    [
      S("M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"),
      L("M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16"),
      L(line(3, 21, 17, 21)),
      L("M8 3.5c-.6.7-.6 1.6 0 2.3M12 3.5c-.6.7-.6 1.6 0 2.3"),
    ],
    ["LocalCafe", "FreeBreakfast", "EmojiFoodBeverage"]
  ),
  g(
    "Cocktail",
    [
      S(poly(4, 4, 20, 4, 12, 13)),
      L(line(12, 13, 12, 20)),
      L(line(8, 20.5, 16, 20.5)),
      K(line(6.8, 7, 17.2, 7)),
    ],
    ["LocalBar", "Liquor", "WineBar"]
  ),
  g(
    "Drink",
    [
      S(poly(5.5, 3.5, 18.5, 3.5, 16.8, 19.2, 15.2, 20.5, 8.8, 20.5, 7.2, 19.2)),
      K(line(6.4, 9.5, 17.6, 9.5)),
    ],
    ["LocalDrink"]
  ),
  g(
    "Burger",
    [
      S("M4 10a8 5.5 0 0 1 16 0Z"),
      L(line(3.5, 13.5, 20.5, 13.5)),
      S("M4.5 16.5h15v.8a2.7 2.7 0 0 1-2.7 2.7H7.2a2.7 2.7 0 0 1-2.7-2.7Z"),
    ],
    ["LunchDining", "DinnerDining"]
  ),
  g(
    "Cake",
    [
      S(rect(4, 11, 16, 9.5, 2)),
      K("M4 15c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0"),
      L(line(8, 11, 8, 8)),
      L(line(12, 11, 12, 8)),
      L(line(16, 11, 16, 8)),
      F(
        "M8 3.5c.8.9 1 1.6.4 2.2a.6.6 0 0 1-.8 0c-.6-.6-.4-1.3.4-2.2ZM12 3.5c.8.9 1 1.6.4 2.2a.6.6 0 0 1-.8 0c-.6-.6-.4-1.3.4-2.2ZM16 3.5c.8.9 1 1.6.4 2.2a.6.6 0 0 1-.8 0c-.6-.6-.4-1.3.4-2.2Z"
      ),
      L(line(3, 20.5, 21, 20.5)),
    ],
    ["Cake"]
  ),
  g(
    "Egg",
    [S("M12 3c3.5 0 6.5 5.3 6.5 10a6.5 6.5 0 0 1-13 0C5.5 8.3 8.5 3 12 3Z")],
    ["Egg", "EggAlt"]
  ),
  g(
    "Apple",
    [
      S(
        "M12 7.5c1.6-1 3-1.3 4.3-1 2.5.6 3.7 3 3.4 6-.4 3.7-2.7 7.8-5 7.8-1 0-1.6-.5-2.7-.5s-1.7.5-2.7.5c-2.3 0-4.6-4.1-5-7.8-.3-3 .9-5.4 3.4-6 1.3-.3 2.7 0 4.3 1Z"
      ),
      L("M12 7.5c0-2 .7-3.5 2.5-4.5"),
    ],
    ["Apple"]
  ),
  g(
    "Cookie",
    [
      S("M20.8 12.6A8.8 8.8 0 1 1 11.4 3.2a3.2 3.2 0 0 0 3.8 4 3.2 3.2 0 0 0 5.6 5.4Z"),
      KF(dot(8.5, 9.5, 1.1)),
      KF(dot(14.5, 15, 1.1)),
      KF(dot(9.5, 15.5, 1.1)),
    ],
    ["Cookie"]
  ),
  g(
    "Flower",
    [
      S(circle(12, 6.5, 3)),
      S(circle(7, 10.5, 3)),
      S(circle(17, 10.5, 3)),
      S(circle(9, 15.5, 3)),
      S(circle(15, 15.5, 3)),
      G(circle(12, 11.7, 2.6)),
      S(circle(12, 11.7, 1.8)),
    ],
    ["LocalFlorist"]
  ),
  g(
    "Spa",
    [
      S(
        "M12 20.5c-4.5 0-8-3-8.5-8 2.5 0 5 .8 6.6 2.5C10.6 9.5 12 6 12 3.5c0 2.5 1.4 6 1.9 11.5 1.6-1.7 4.1-2.5 6.6-2.5-.5 5-4 8-8.5 8Z"
      ),
    ],
    ["Spa", "Eco", "Park"]
  ),
  g(
    "Umbrella",
    [S("M2.5 12a9.5 8 0 0 1 19 0Z"), L("M12 12v6.5a2 2 0 0 1-4 0"), L(line(12, 3, 12, 4))],
    ["BeachAccess"]
  ),
  g(
    "Hanger",
    [
      L("M10 6.5a2 2 0 1 1 3 1.7c-.7.4-1 1-1 1.8v.5"),
      L("M12 10.5 3.6 16.4a1.2 1.2 0 0 0 .7 2.1h15.4a1.2 1.2 0 0 0 .7-2.1Z"),
    ],
    ["Checkroom", "DryCleaning"]
  ),
  g(
    "Dumbbell",
    [
      S(rect(2.5, 9, 3, 6, 1)),
      S(rect(5.5, 7, 3, 10, 1)),
      S(rect(15.5, 7, 3, 10, 1)),
      S(rect(18.5, 9, 3, 6, 1)),
      L(line(8.5, 12, 15.5, 12)),
    ],
    ["FitnessCenter"]
  ),
  g(
    "SportsSoccer",
    [
      S(circle(12, 12, 9)),
      KF(poly(12, 8.5, 15.3, 10.9, 14, 14.8, 10, 14.8, 8.7, 10.9)),
      K(line(12, 8.5, 12, 3.5)),
      K(line(15.3, 10.9, 20, 9.5)),
      K(line(14, 14.8, 16.8, 19)),
      K(line(10, 14.8, 7.2, 19)),
      K(line(8.7, 10.9, 4, 9.5)),
    ],
    ["SportsSoccer", "SportsFootball"]
  ),
  g(
    "Whistle",
    [S("M10 8h11v5h-2.5A7 7 0 1 1 10 8Z"), K(circle(10, 15, 2.5)), L(line(14, 8, 14, 5.5))],
    ["Sports", "SportsScore"]
  ),
  g(
    "Pets",
    [
      S(ellipse(12, 16.5, 4.2, 3.6)),
      S(ellipse(5.5, 11, 2, 2.4)),
      S(ellipse(18.5, 11, 2, 2.4)),
      S(ellipse(9, 6, 2, 2.5)),
      S(ellipse(15, 6, 2, 2.5)),
    ],
    ["Pets"]
  ),
  g(
    "Sanitizer",
    [
      S("M7 10.5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z"),
      L(line(12, 8.5, 12, 4.5)),
      L(line(9.5, 4.5, 15.5, 4.5, 16.5, 6)),
      K("M12 12.5c1.2 1.4 2 2.3 2 3.3a2 2 0 0 1-4 0c0-1 .8-1.9 2-3.3Z"),
    ],
    ["Sanitizer", "Soap"]
  ),
  g(
    "WaterDrop",
    [
      S("M12 3c3.5 4.2 6.5 7.7 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 10.7 8.5 7.2 12 3Z"),
      K("M9 14.5a3 3 0 0 0 2.5 3"),
    ],
    ["WaterDrop", "Opacity", "InvertColors"]
  ),
  g(
    "Microscope",
    [
      S(rect(9.5, 3, 4, 8, 1)),
      L("M11.5 11v2"),
      L("M15 9.5a5.5 5.5 0 0 1-2.6 10.4"),
      L(line(5, 20.5, 19, 20.5)),
      L(line(8, 17, 12, 17)),
    ],
    ["Biotech", "Science"]
  ),
  g(
    "Robot",
    [
      S(rect(4, 7, 16, 12, 3)),
      KF(dot(9, 12, 1.4)),
      KF(dot(15, 12, 1.4)),
      K(line(9.5, 15.5, 14.5, 15.5)),
      L(line(12, 7, 12, 4.5)),
      F(dot(12, 3.5, 1.2)),
      L(line(2, 11, 2, 15)),
      L(line(22, 11, 22, 15)),
    ],
    ["SmartToy", "PrecisionManufacturing"]
  ),
  g(
    "Celebrate",
    [
      S(poly(3.5, 20.5, 8, 8.5, 15.5, 16)),
      L("M13 9.5c1-1.8 2.8-2.2 4.5-1.5M10.5 5.5c.5-1 .5-2 0-3M17 12.5c1-.3 2-.2 3 .5"),
      F(dot(15, 4, 1)),
      F(dot(20, 8, 1)),
      F(dot(19.5, 3, 0.8)),
    ],
    ["Celebration"]
  ),
  g(
    "Palette",
    [
      S(
        "M12 3a9 9 0 0 0 0 18c1.1 0 1.7-.7 1.7-1.6 0-.5-.3-.9-.6-1.3-.3-.4-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3Z"
      ),
      KF(dot(7.5, 12, 1.3)),
      KF(dot(9, 7.8, 1.3)),
      KF(dot(13.5, 6.8, 1.3)),
      KF(dot(17, 9.5, 1.3)),
    ],
    ["Palette", "ColorLens"]
  ),
];
