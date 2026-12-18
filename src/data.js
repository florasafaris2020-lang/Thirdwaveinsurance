// Rate data transcribed from the supplied Third Wave rate sheets.
// Customer-facing pricing is calculated in the quote engine; no pricing formulas are rendered.
export const rateData = {
  "insurers": [
    {
      "id": "amaco",
      "name": "Africa Merchant Assurance",
      "shortName": "AMACO",
      "fullName": "Africa Merchant Assurance Company (AMACO)",
      "logo": "/assets/amaco.png"
    },
    {
      "id": "definite",
      "name": "Definite Assurance",
      "shortName": "Definite",
      "fullName": "Definite Assurance Company",
      "logo": "/assets/definite.png"
    },
    {
      "id": "directline",
      "name": "Directline Assurance",
      "shortName": "Directline",
      "fullName": "Directline Assurance Company",
      "logo": "/assets/directline.jpg"
    },
    {
      "id": "fidelity",
      "name": "Fidelity Shield Insurance",
      "shortName": "Fidelity",
      "fullName": "Fidelity Shield Insurance Company",
      "logo": "/assets/fidelity.png"
    },
    {
      "id": "kenyaorient",
      "name": "Kenya Orient Insurance",
      "shortName": "Kenya Orient",
      "fullName": "Kenya Orient Insurance",
      "logo": "/assets/kenyaorient.jpg"
    },
    {
      "id": "monarch",
      "name": "Monarch Insurance",
      "shortName": "Monarch",
      "fullName": "Monarch Insurance Company",
      "logo": "/assets/monarch.png"
    },
    {
      "id": "takaful",
      "name": "Takaful Insurance of Africa",
      "shortName": "Takaful",
      "fullName": "Takaful Insurance of Africa",
      "logo": "/assets/takaful.png"
    },
    {
      "id": "pioneer",
      "name": "Pioneer Assurance",
      "shortName": "Pioneer",
      "fullName": "Pioneer Assurance Company",
      "logo": "/assets/pioneer.jpg"
    }
  ],
  "classes": [
    {
      "id": "Commercial",
      "label": "Commercial",
      "certificate": "Type B - Commercial Vehicle"
    },
    {
      "id": "Commercial Hybrid",
      "label": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle"
    },
    {
      "id": "Commercial Institutional",
      "label": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle"
    },
    {
      "id": "Private Car",
      "label": "Private Car",
      "certificate": "Type C - Private Car"
    },
    {
      "id": "Special Types",
      "label": "Special Types",
      "certificate": "Type B - Commercial Vehicle"
    },
    {
      "id": "Motor Cycle Private",
      "label": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle"
    },
    {
      "id": "Motor Cycle PSV",
      "label": "Motor Cycle PSV",
      "certificate": "Type D - PSV"
    },
    {
      "id": "Tuk Tuk Commercial",
      "label": "Tuk Tuk Commercial",
      "certificate": "Type B - Commercial Vehicle"
    }
  ],
  "commercialGroups": [
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 30.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 40.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 50.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Motor Trade (Road Risk)",
      "metric": "fixed",
      "points": [],
      "cost": 10085.0,
      "regressionPrice": 12102.0
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 5565.0,
          "regressionPrice": 6613.0
        },
        {
          "value": 5.0,
          "cost": 8076.0,
          "regressionPrice": 8905.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 11769.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "School Buses",
      "metric": "passengers",
      "points": [
        {
          "value": 1.0,
          "cost": 7785.0,
          "regressionPrice": 8820.0
        },
        {
          "value": 2.0,
          "cost": 8076.0,
          "regressionPrice": 9180.0
        },
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 10260.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 12059.0
        },
        {
          "value": 15.0,
          "cost": 12346.0,
          "regressionPrice": 13858.0
        },
        {
          "value": 20.0,
          "cost": 13601.0,
          "regressionPrice": 15658.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 9081.0,
          "regressionPrice": 10790.0
        },
        {
          "value": 10.0,
          "cost": 12094.0,
          "regressionPrice": 12869.0
        },
        {
          "value": 15.0,
          "cost": 12094.0,
          "regressionPrice": 14949.0
        },
        {
          "value": 20.0,
          "cost": 15108.0,
          "regressionPrice": 17028.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 10.0,
          "cost": 13099.0,
          "regressionPrice": 14679.0
        },
        {
          "value": 15.0,
          "cost": 15610.0,
          "regressionPrice": 18722.0
        },
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 22765.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 5063.0,
      "regressionPrice": 6076.0
    },
    {
      "insurer": "amaco",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Ambulance, Fire Fighting & Hearse",
      "metric": "fixed",
      "points": [],
      "cost": 10085.0,
      "regressionPrice": 12102.0
    },
    {
      "insurer": "amaco",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Tractors & Special Types",
      "metric": "fixed",
      "points": [],
      "cost": 6076.0,
      "regressionPrice": 6076.0
    },
    {
      "insurer": "amaco",
      "class": "Tuk Tuk Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 5023.0,
      "regressionPrice": 5777.0
    },
    {
      "insurer": "definite",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 9583.0,
          "regressionPrice": 12927.0
        },
        {
          "value": 30.0,
          "cost": 15108.0,
          "regressionPrice": 14833.0
        },
        {
          "value": 40.0,
          "cost": 15108.0,
          "regressionPrice": 16739.0
        },
        {
          "value": 50.0,
          "cost": 15108.0,
          "regressionPrice": 18645.0
        }
      ]
    },
    {
      "insurer": "definite",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "fixed",
      "points": [],
      "cost": 5565.0,
      "regressionPrice": 6678.0
    },
    {
      "insurer": "definite",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 7574.0,
          "regressionPrice": 9404.0
        },
        {
          "value": 10.0,
          "cost": 9583.0,
          "regressionPrice": 10097.0
        },
        {
          "value": 15.0,
          "cost": 9583.0,
          "regressionPrice": 10790.0
        },
        {
          "value": 20.0,
          "cost": 9583.0,
          "regressionPrice": 11483.0
        }
      ]
    },
    {
      "insurer": "definite",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 12717.0
        },
        {
          "value": 10.0,
          "cost": 17511.0,
          "regressionPrice": 16723.0
        },
        {
          "value": 15.0,
          "cost": 18767.0,
          "regressionPrice": 20729.0
        },
        {
          "value": 20.0,
          "cost": 20023.0,
          "regressionPrice": 24735.0
        }
      ]
    },
    {
      "insurer": "definite",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3305.0,
      "regressionPrice": 3966.0
    },
    {
      "insurer": "definite",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3500.0,
      "regressionPrice": 4200.0
    },
    {
      "insurer": "directline",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 20230.0,
          "regressionPrice": 25032.0
        },
        {
          "value": 30.0,
          "cost": 25353.0,
          "regressionPrice": 26800.0
        },
        {
          "value": 40.0,
          "cost": 25353.0,
          "regressionPrice": 28567.0
        },
        {
          "value": 50.0,
          "cost": 25353.0,
          "regressionPrice": 30335.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 5665.0,
          "regressionPrice": 6349.0
        },
        {
          "value": 5.0,
          "cost": 8176.0,
          "regressionPrice": 9701.0
        },
        {
          "value": 10.0,
          "cost": 12194.0,
          "regressionPrice": 13891.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 10155.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 11599.0
        },
        {
          "value": 15.0,
          "cost": 11341.0,
          "regressionPrice": 13042.0
        },
        {
          "value": 20.0,
          "cost": 12596.0,
          "regressionPrice": 14486.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 1871.0,
      "regressionPrice": 2152.0
    },
    {
      "insurer": "directline",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3494.0,
      "regressionPrice": 4019.0
    },
    {
      "insurer": "fidelity",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 15108.0,
          "regressionPrice": 18130.0
        }
      ]
    },
    {
      "insurer": "fidelity",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 15108.0,
      "regressionPrice": 17375.0
    },
    {
      "insurer": "kenyaorient",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "monarch",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 9185.0,
          "regressionPrice": 12144.0
        },
        {
          "value": 30.0,
          "cost": 13768.0,
          "regressionPrice": 13726.0
        },
        {
          "value": 40.0,
          "cost": 13768.0,
          "regressionPrice": 15307.0
        },
        {
          "value": 50.0,
          "cost": 13768.0,
          "regressionPrice": 16888.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 3881.0,
          "regressionPrice": 4551.0
        },
        {
          "value": 5.0,
          "cost": 5070.0,
          "regressionPrice": 5534.0
        },
        {
          "value": 10.0,
          "cost": 5985.0,
          "regressionPrice": 6762.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 6319.0,
          "regressionPrice": 6978.0
        },
        {
          "value": 10.0,
          "cost": 7574.0,
          "regressionPrice": 9577.0
        },
        {
          "value": 15.0,
          "cost": 11341.0,
          "regressionPrice": 12176.0
        },
        {
          "value": 20.0,
          "cost": 12596.0,
          "regressionPrice": 14775.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 1870.0,
      "regressionPrice": 2151.0
    },
    {
      "insurer": "monarch",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3300.0,
      "regressionPrice": 3795.0
    },
    {
      "insurer": "monarch",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Tractors & Special Types",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "monarch",
      "class": "Tuk Tuk Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 2794.0,
      "regressionPrice": 3214.0
    },
    {
      "insurer": "pioneer",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 10085.0,
          "regressionPrice": 12176.0
        },
        {
          "value": 10.0,
          "cost": 15108.0,
          "regressionPrice": 15642.0
        },
        {
          "value": 15.0,
          "cost": 15108.0,
          "regressionPrice": 19107.0
        },
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 22573.0
        }
      ]
    },
    {
      "insurer": "pioneer",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 12561.0
        },
        {
          "value": 15.0,
          "cost": 16364.0,
          "regressionPrice": 16893.0
        },
        {
          "value": 20.0,
          "cost": 17619.0,
          "regressionPrice": 21225.0
        }
      ]
    },
    {
      "insurer": "pioneer",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "takaful",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 24156.0
        },
        {
          "value": 30.0,
          "cost": 20130.0,
          "regressionPrice": 24156.0
        }
      ]
    },
    {
      "insurer": "takaful",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 7574.0,
          "regressionPrice": 9208.0
        },
        {
          "value": 5.0,
          "cost": 12094.0,
          "regressionPrice": 13014.0
        },
        {
          "value": 10.0,
          "cost": 15108.0,
          "regressionPrice": 17772.0
        }
      ]
    },
    {
      "insurer": "takaful",
      "class": "Motor Cycle PSV",
      "certificate": "Type D - PSV",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    },
    {
      "insurer": "takaful",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Agriculture & Forestry Vehicles",
      "metric": "fixed",
      "points": [],
      "cost": 12094.0,
      "regressionPrice": 13909.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Ambulances",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Fire Engines",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Fuel Tankers",
      "metric": "fixed",
      "points": [],
      "cost": 25153.0,
      "regressionPrice": 28926.0
    }
  ],
  "commercialRates": [
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 30.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 40.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        },
        {
          "value": 50.0,
          "cost": 12094.0,
          "regressionPrice": 14513.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Motor Trade (Road Risk)",
      "metric": "fixed",
      "points": [],
      "cost": 10085.0,
      "regressionPrice": 12102.0
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 5565.0,
          "regressionPrice": 6613.0
        },
        {
          "value": 5.0,
          "cost": 8076.0,
          "regressionPrice": 8905.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 11769.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "School Buses",
      "metric": "passengers",
      "points": [
        {
          "value": 1.0,
          "cost": 7785.0,
          "regressionPrice": 8820.0
        },
        {
          "value": 2.0,
          "cost": 8076.0,
          "regressionPrice": 9180.0
        },
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 10260.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 12059.0
        },
        {
          "value": 15.0,
          "cost": 12346.0,
          "regressionPrice": 13858.0
        },
        {
          "value": 20.0,
          "cost": 13601.0,
          "regressionPrice": 15658.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 9081.0,
          "regressionPrice": 10790.0
        },
        {
          "value": 10.0,
          "cost": 12094.0,
          "regressionPrice": 12869.0
        },
        {
          "value": 15.0,
          "cost": 12094.0,
          "regressionPrice": 14949.0
        },
        {
          "value": 20.0,
          "cost": 15108.0,
          "regressionPrice": 17028.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 10.0,
          "cost": 13099.0,
          "regressionPrice": 14679.0
        },
        {
          "value": 15.0,
          "cost": 15610.0,
          "regressionPrice": 18722.0
        },
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 22765.0
        }
      ]
    },
    {
      "insurer": "amaco",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Ambulance, Fire Fighting & Hearse",
      "metric": "fixed",
      "points": [],
      "cost": 10085.0,
      "regressionPrice": 12102.0
    },
    {
      "insurer": "amaco",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Tractors & Special Types",
      "metric": "fixed",
      "points": [],
      "cost": 6076.0,
      "regressionPrice": 6076.0
    },
    {
      "insurer": "amaco",
      "class": "Tuk Tuk Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 5023.0,
      "regressionPrice": 5777.0
    },
    {
      "insurer": "definite",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 9583.0,
          "regressionPrice": 12927.0
        },
        {
          "value": 30.0,
          "cost": 15108.0,
          "regressionPrice": 14833.0
        },
        {
          "value": 40.0,
          "cost": 15108.0,
          "regressionPrice": 16739.0
        },
        {
          "value": 50.0,
          "cost": 15108.0,
          "regressionPrice": 18645.0
        }
      ]
    },
    {
      "insurer": "definite",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "fixed",
      "points": [],
      "cost": 5565.0,
      "regressionPrice": 6678.0
    },
    {
      "insurer": "definite",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 7574.0,
          "regressionPrice": 9404.0
        },
        {
          "value": 10.0,
          "cost": 9583.0,
          "regressionPrice": 10097.0
        },
        {
          "value": 15.0,
          "cost": 9583.0,
          "regressionPrice": 10790.0
        },
        {
          "value": 20.0,
          "cost": 9583.0,
          "regressionPrice": 11483.0
        }
      ]
    },
    {
      "insurer": "definite",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 12717.0
        },
        {
          "value": 10.0,
          "cost": 17511.0,
          "regressionPrice": 16723.0
        },
        {
          "value": 15.0,
          "cost": 18767.0,
          "regressionPrice": 20729.0
        },
        {
          "value": 20.0,
          "cost": 20023.0,
          "regressionPrice": 24735.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 20230.0,
          "regressionPrice": 25032.0
        },
        {
          "value": 30.0,
          "cost": 25353.0,
          "regressionPrice": 26800.0
        },
        {
          "value": 40.0,
          "cost": 25353.0,
          "regressionPrice": 28567.0
        },
        {
          "value": 50.0,
          "cost": 25353.0,
          "regressionPrice": 30335.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 5665.0,
          "regressionPrice": 6349.0
        },
        {
          "value": 5.0,
          "cost": 8176.0,
          "regressionPrice": 9701.0
        },
        {
          "value": 10.0,
          "cost": 12194.0,
          "regressionPrice": 13891.0
        }
      ]
    },
    {
      "insurer": "directline",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 8830.0,
          "regressionPrice": 10155.0
        },
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 11599.0
        },
        {
          "value": 15.0,
          "cost": 11341.0,
          "regressionPrice": 13042.0
        },
        {
          "value": 20.0,
          "cost": 12596.0,
          "regressionPrice": 14486.0
        }
      ]
    },
    {
      "insurer": "fidelity",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 15108.0,
          "regressionPrice": 18130.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 9185.0,
          "regressionPrice": 12144.0
        },
        {
          "value": 30.0,
          "cost": 13768.0,
          "regressionPrice": 13726.0
        },
        {
          "value": 40.0,
          "cost": 13768.0,
          "regressionPrice": 15307.0
        },
        {
          "value": 50.0,
          "cost": 13768.0,
          "regressionPrice": 16888.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 3881.0,
          "regressionPrice": 4551.0
        },
        {
          "value": 5.0,
          "cost": 5070.0,
          "regressionPrice": 5534.0
        },
        {
          "value": 10.0,
          "cost": 5985.0,
          "regressionPrice": 6762.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 5.0,
          "cost": 6319.0,
          "regressionPrice": 6978.0
        },
        {
          "value": 10.0,
          "cost": 7574.0,
          "regressionPrice": 9577.0
        },
        {
          "value": 15.0,
          "cost": 11341.0,
          "regressionPrice": 12176.0
        },
        {
          "value": 20.0,
          "cost": 12596.0,
          "regressionPrice": 14775.0
        }
      ]
    },
    {
      "insurer": "monarch",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Tractors & Special Types",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "monarch",
      "class": "Tuk Tuk Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 2794.0,
      "regressionPrice": 3214.0
    },
    {
      "insurer": "pioneer",
      "class": "Commercial Hybrid",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods & General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 5.0,
          "cost": 10085.0,
          "regressionPrice": 12176.0
        },
        {
          "value": 10.0,
          "cost": 15108.0,
          "regressionPrice": 15642.0
        },
        {
          "value": 15.0,
          "cost": 15108.0,
          "regressionPrice": 19107.0
        },
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 22573.0
        }
      ]
    },
    {
      "insurer": "pioneer",
      "class": "Commercial Institutional",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "PLL",
      "metric": "passengers",
      "points": [
        {
          "value": 10.0,
          "cost": 10085.0,
          "regressionPrice": 12561.0
        },
        {
          "value": 15.0,
          "cost": 16364.0,
          "regressionPrice": 16893.0
        },
        {
          "value": 20.0,
          "cost": 17619.0,
          "regressionPrice": 21225.0
        }
      ]
    },
    {
      "insurer": "takaful",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "General Cartage",
      "metric": "tonnage",
      "points": [
        {
          "value": 20.0,
          "cost": 20130.0,
          "regressionPrice": 24156.0
        },
        {
          "value": 30.0,
          "cost": 20130.0,
          "regressionPrice": 24156.0
        }
      ]
    },
    {
      "insurer": "takaful",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "metric": "tonnage",
      "points": [
        {
          "value": 1.0,
          "cost": 7574.0,
          "regressionPrice": 9208.0
        },
        {
          "value": 5.0,
          "cost": 12094.0,
          "regressionPrice": 13014.0
        },
        {
          "value": 10.0,
          "cost": 15108.0,
          "regressionPrice": 17772.0
        }
      ]
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Agriculture & Forestry Vehicles",
      "metric": "fixed",
      "points": [],
      "cost": 12094.0,
      "regressionPrice": 13909.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Ambulances",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Fire Engines",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    },
    {
      "insurer": "takaful",
      "class": "Special Types",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Fuel Tankers",
      "metric": "fixed",
      "points": [],
      "cost": 25153.0,
      "regressionPrice": 28926.0
    }
  ],
  "privateRates": [
    {
      "insurer": "amaco",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 5063.0,
      "regressionPrice": 6076.0
    },
    {
      "insurer": "definite",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3500.0,
      "regressionPrice": 4200.0
    },
    {
      "insurer": "directline",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3494.0,
      "regressionPrice": 4019.0
    },
    {
      "insurer": "fidelity",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 15108.0,
      "regressionPrice": 17375.0
    },
    {
      "insurer": "kenyaorient",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "monarch",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3300.0,
      "regressionPrice": 3795.0
    },
    {
      "insurer": "pioneer",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    },
    {
      "insurer": "takaful",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 7574.0,
      "regressionPrice": 8711.0
    }
  ],
  "motorcycleRates": [
    {
      "insurer": "definite",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 3305.0,
      "regressionPrice": 3966.0
    },
    {
      "insurer": "directline",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 1871.0,
      "regressionPrice": 2152.0
    },
    {
      "insurer": "monarch",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 1870.0,
      "regressionPrice": 2151.0
    }
  ],
  "motorcycleCommercialRates": [
    {
      "insurer": "takaful",
      "class": "Motor Cycle PSV",
      "certificate": "Type D - PSV",
      "subclass": "Not specified",
      "metric": "fixed",
      "points": [],
      "cost": 20130.0,
      "regressionPrice": 23150.0
    }
  ],
  "torRates": [
    {
      "insurer": "monarch",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "price": 1200
    },
    {
      "insurer": "definite",
      "class": "Motor Cycle Private",
      "certificate": "Type D - Motor Cycle",
      "subclass": "Not specified",
      "price": 1500
    },
    {
      "insurer": "kenyaorient",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "price": 1500
    },
    {
      "insurer": "directline",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "price": 1200
    },
    {
      "insurer": "monarch",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "price": 1200
    },
    {
      "insurer": "definite",
      "class": "Private Car",
      "certificate": "Type C - Private Car",
      "subclass": "Not specified",
      "price": 1100
    },
    {
      "insurer": "definite",
      "class": "Commercial",
      "certificate": "Type B - Commercial Vehicle",
      "subclass": "Own Goods",
      "price": 1200
    }
  ],
  "privateComprehensiveRates": [
    {
      "insurer": "pioneer",
      "rate": 0.042
    },
    {
      "insurer": "directline",
      "rate": 0.044
    }
  ],
  "commercialComprehensiveRates": [
    {
      "insurer": "directline",
      "rate": 0.05,
      "minimum": 10000
    },
    {
      "insurer": "pioneer",
      "rate": 0.049,
      "minimum": 10000
    },
    {
      "insurer": "monarch",
      "rate": 0.052,
      "minimum": 10000
    }
  ],
  "privateExtras": [
    {
      "id": "none",
      "label": "No extra cover",
      "price": 0
    },
    {
      "id": "windscreen",
      "label": "Windscreen cover",
      "price": 3000
    },
    {
      "id": "towing",
      "label": "Towing and entertainment",
      "price": 2000
    },
    {
      "id": "excess",
      "label": "Excess protector",
      "price": 4500
    },
    {
      "id": "bundle",
      "label": "Windscreen, towing and excess protector bundle",
      "price": 8500
    }
  ],
  "commercialExtras": [
    {
      "id": "goods",
      "label": "Goods in transit",
      "price": 3000
    },
    {
      "id": "passenger",
      "label": "Passenger personal accident",
      "price": 4000
    },
    {
      "id": "excess",
      "label": "Excess protector",
      "price": 5500
    }
  ]
};
