import { Operation, RiskLane } from '../../domain/types';

export const MOCK_OPERATIONS: Operation[] = [
  {
    id: "op-101",
    contractId: "CTR-2024-8891",
    clientName: "Solaris Energy Group",
    businessLine: "Commercial",
    assetName: "Photovoltaic Park Alpha",
    sector: "Energy",
    location: "Almería, Spain",
    amount: 12.5,
    status: "Evaluated",
    lastUpdated: "2024-03-10T14:30:00Z",
    data: {
      companyName: "Solaris Energy Group",
      sector: "Energy",
      location: "Almería, Spain",
      assetType: "Solar Farm",
      loanAmount: 12.5,
      currentEbitda: 3.2,
      currentDebt: 8.0
    },
    analysis: {
      riskLane: RiskLane.GREEN,
      vulnerabilityFactor: "Low physical risk exposure",
      climateThreat: "Heat Stress (Manageable)",
      geoCoordinates: { lat: 36.8381, lng: -2.4597 },
      hazards: [
        { name: "Heat Stress", status: "In-Scope", severity: "Medium", justification: "High temps reduce efficiency but do not damage asset." },
        { name: "Flood", status: "Out-of-Scope", severity: "Low", justification: "Elevated terrain." }
      ],
      taxonomyAssessment: {
        environmentalObjective: "Climate Change Mitigation",
        alignmentStatus: "Aligned",
        activityType: "Enabling Activity",
        climateScenarios: {
            scenariosUsed: ["IPCC SSP2-4.5 (Median)", "IPCC SSP5-8.5 (Pessimistic)"],
            timeHorizons: ["2030", "2050"],
            dataResolution: "High Resolution (5km grid)",
            justification: "Proportionate to the 25-year asset lifespan."
        },
        riskScreening: {
            methodology: "CMIP6 Downscaled Models",
            methodologyByHazard: {
                "Temperature Variability": "Quantitative Hazard Modelling",
                "Solar Radiation": "Qualitative Risk Assessment"
            },
            materialRisks: ["Temperature Variability", "Solar Radiation"],
            isProportionate: true
        },
        adaptationSolutions: {
            planDescription: "Implementation of heat-resistant photovoltaic coating and passive airflow cooling structure.",
            substantiallyReducesRisk: true,
            natureBasedSolution: false,
            dnshCompliant: true,
            insuranceCoverage: {
                hasCoverage: true,
                details: "Business interruption and property damage for extreme heat events",
                recommendedAction: ""
            }
        },
        evidence: {
            documents: [
                { name: "Climate Vulnerability Assessment V2.pdf", type: "Report", status: "Attached" },
                { name: "Panel Efficiency Certification", type: "Certificate", status: "Attached" },
                { name: "Site Engineering Plans", type: "Plan", status: "Attached" }
            ],
            gapAnalysis: "None. Documentation is complete."
        }
      },
      financialImpact: {
        stressedRevenueDropPercentage: 2,
        stressedEbitda: 3.1,
        initialLeverage: 2.5,
        stressedLeverage: 2.58,
        shadowPdIncrease: "Low",
        
        postAdaptationRevenueDropPercentage: 1,
        postAdaptationEbitda: 3.15,
        postAdaptationLeverage: 2.53,
        postAdaptationShadowPd: "Stable",

        transmissionChannels: [
          { hazard: "Heat Stress", mechanism: "Reduced PV output efficiency at >35°C", financialImpact: "-1.5% Revenue" },
          { hazard: "Heat Stress", mechanism: "Increased cooling O&M costs", financialImpact: "-0.5% Revenue" }
        ]
      },
      technicalAlert: "Standard monitoring required.",
      commercialPitch: "Eligible for Green Loan.",
      financingProposal: {
        productType: "Green Loan",
        baseRate: "Euribor + 1.8%",
        sllDiscount: "-10 bps",
        maturity: "12 Years",
        covenants: ["Availability > 99%", "Maintenance Protocol Compliance"],
        kpis: ["Renewable Energy Production (MWh)"]
      }
    }
  },
  {
    id: "op-102",
    contractId: "CTR-2024-9002",
    clientName: "Coastal Hotels Int.",
    assetName: "Grand Marina Resort",
    sector: "Hospitality",
    location: "Miami, FL, USA",
    amount: 45.0,
    status: "Pending",
    lastUpdated: "2024-03-12T09:15:00Z",
    businessLine: "CIB",
    geoCoordinates: { lat: 25.7617, lng: -80.1918 },
    data: {
      companyName: "Coastal Hotels Int.",
      sector: "Hospitality",
      location: "Miami, FL, USA",
      assetType: "Luxury Resort",
      loanAmount: 45.0,
      currentEbitda: 12.0,
      currentDebt: 35.0,
      propertyValue: 65
    }
  },
  {
    id: "op-103",
    contractId: "CTR-2024-9155",
    clientName: "Agrícola del Sur S.L.",
    businessLine: "Commercial",
    assetName: "Citrus Orchards",
    sector: "Agriculture",
    location: "Seville, Spain",
    amount: 5.0,
    status: "Evaluated",
    lastUpdated: "2024-03-11T11:20:00Z",
    data: {
      companyName: "Agrícola del Sur S.L.",
      sector: "Agriculture",
      location: "Seville, Spain",
      assetType: "Citrus Orchards (Irrigated)",
      loanAmount: 5.0,
      currentEbitda: 2.0,
      currentDebt: 5.0
    },
    analysis: {
        riskLane: RiskLane.ORANGE,
        vulnerabilityFactor: "High Water Dependency in Drought Zone",
        climateThreat: "Severe Drought",
        geoCoordinates: { lat: 37.3891, lng: -5.9845 },
        hazards: [
            { name: "Drought", status: "In-Scope", severity: "High", justification: "Asset location in severe water stress zone."}
        ],
        taxonomyAssessment: {
          environmentalObjective: "Climate Change Adaptation",
          alignmentStatus: "Partially Aligned",
          activityType: "Adapted Activity",
          climateScenarios: {
              scenariosUsed: ["IPCC RCP 8.5"],
              timeHorizons: ["2030"],
              dataResolution: "Regional (Andalusia Basin)",
              justification: "Focus on near-term acute water stress."
          },
          riskScreening: {
              methodology: "Historical Trend + Linear Projection",
              methodologyByHazard: {
                  "Water Stress": "Qualitative Risk Assessment",
                  "Drought": "Quantitative Hazard Modelling"
              },
              materialRisks: ["Water Stress", "Drought"],
              isProportionate: false
          },
          adaptationSolutions: {
              planDescription: "Current drip irrigation system. Proposed upgrade to smart metering.",
              substantiallyReducesRisk: false,
              natureBasedSolution: false,
              dnshCompliant: true,
              estimatedCost: 0.8,
              insuranceCoverage: {
                  hasCoverage: true,
                  details: "Seguro paramétrico por índice de sequía (Andalucía); activación por umbral NDVI",
                  recommendedAction: "Ampliar cobertura a eventos pluviométricos extremos"
              }
          },
          evidence: {
              documents: [
                  { name: "Hydrological Impact Study", type: "Report", status: "Missing" },
                  { name: "Irrigation Technical Spec", type: "Plan", status: "Attached" }
              ],
              gapAnalysis: "Missing robust modeling for 2050 scenarios. Adaptation plan lacks evidence of substantial risk reduction (Point 1)."
          }
        },
        financialImpact: {
            stressedRevenueDropPercentage: 20,
            stressedEbitda: 1.6,
            initialLeverage: 2.5,
            stressedLeverage: 3.1,
            shadowPdIncrease: "High",
            
            postAdaptationRevenueDropPercentage: 5,
            postAdaptationEbitda: 1.9,
            postAdaptationLeverage: 2.63,
            postAdaptationShadowPd: "Low/Stable",

            transmissionChannels: [
              { hazard: "Drought", mechanism: "Irrigation restriction (-30% allocation)", financialImpact: "-15% Crop Yield (Revenue)" },
              { hazard: "Drought", mechanism: "Increased water procurement costs", financialImpact: "-5% Opex Margin" }
            ]
        },
        technicalAlert: "PD degradation significant.",
        commercialPitch: "Propose SLL for irrigation.",
        financingProposal: {
            productType: "SLL (Sustainability Linked Loan)",
            baseRate: "Euribor + 3.5%",
            sllDiscount: "-20 bps",
            maturity: "5 Years",
            covenants: ["Water Usage < 4000m3/ha", "Drip Irrigation Coverage 100%"],
            kpis: ["Water Efficiency (%)", "Sustainable Certification"]
        }
    }
  },
  {
      id: "op-104",
      contractId: "CTR-2024-9210",
      clientName: "Nordic Logistics",
      businessLine: "CIB",
      geoCoordinates: { lat: 53.5511, lng: 9.9937 },
      assetName: "Hamburg Distribution Center",
      sector: "Logistics",
      location: "Hamburg, Germany",
      amount: 22.0,
      status: "Pending",
      lastUpdated: "2024-03-14T08:00:00Z",
      data: {
          companyName: "Nordic Logistics",
          sector: "Logistics",
          location: "Hamburg, Germany",
          assetType: "Warehouse",
          loanAmount: 22.0,
          currentEbitda: 5.5,
          currentDebt: 15.0
      }
  },
  // Historical: préstamos ya concedidos / denegados
  {
    id: "op-hist-1",
    contractId: "CTR-2023-4521",
    clientName: "Vega Solar S.A.",
    businessLine: "Commercial",
    assetName: "Plantas Fotovoltaicas Valencia",
    sector: "Energy",
    location: "Valencia, Spain",
    amount: 18.0,
    status: "Approved",
    lastUpdated: "2023-06-15T10:00:00Z",
    data: {
      companyName: "Vega Solar S.A.",
      sector: "Energy",
      location: "Valencia, Spain",
      assetType: "Solar Farm",
      loanAmount: 18.0,
      currentEbitda: 4.2,
      currentDebt: 10.0
    },
    analysis: {
      riskLane: RiskLane.GREEN,
      vulnerabilityFactor: "Low",
      climateThreat: "Heat Stress",
      geoCoordinates: { lat: 39.4699, lng: -0.3763 },
      hazards: [{ name: "Heat Stress", status: "In-Scope", severity: "Low", justification: "Manageable." }],
      taxonomyAssessment: {
        environmentalObjective: "Climate Change Mitigation",
        alignmentStatus: "Aligned",
        activityType: "Enabling Activity",
        climateScenarios: { scenariosUsed: ["RCP 4.5"], timeHorizons: ["2030"], dataResolution: "5km", justification: "Standard." },
        riskScreening: { methodology: "CRVA", materialRisks: ["Temperature Variability"], isProportionate: true },
        adaptationSolutions: { planDescription: "Cooling systems.", substantiallyReducesRisk: true, natureBasedSolution: false, dnshCompliant: true },
        evidence: { documents: [], gapAnalysis: "" }
      },
      financialImpact: {
        stressedRevenueDropPercentage: 3,
        stressedEbitda: 4.1,
        initialLeverage: 2.38,
        stressedLeverage: 2.44,
        shadowPdIncrease: "Low",
        postAdaptationRevenueDropPercentage: 1,
        postAdaptationEbitda: 4.15,
        postAdaptationLeverage: 2.41,
        postAdaptationShadowPd: "Stable",
        transmissionChannels: []
      },
      technicalAlert: "Approved.",
      commercialPitch: "Green Loan eligible.",
      financingProposal: {
        productType: "Green Loan",
        baseRate: "Euribor + 2%",
        sllDiscount: "-10 bps",
        maturity: "10 Years",
        covenants: [],
        kpis: []
      }
    }
  },
  {
    id: "op-hist-2",
    contractId: "CTR-2023-5108",
    clientName: "Ribera Agrícola",
    businessLine: "Commercial",
    assetName: "Cultivos de Arroz - Delta del Ebro",
    sector: "Agriculture",
    location: "Delta del Ebro, Spain",
    amount: 8.5,
    status: "Approved",
    lastUpdated: "2023-09-20T14:22:00Z",
    data: {
      companyName: "Ribera Agrícola",
      sector: "Agriculture",
      location: "Delta del Ebro, Spain",
      assetType: "Rice Cultivation",
      loanAmount: 8.5,
      currentEbitda: 2.1,
      currentDebt: 6.0
    },
    analysis: {
      riskLane: RiskLane.ORANGE,
      vulnerabilityFactor: "Water stress and salinity",
      climateThreat: "Drought, Sea Level Rise",
      geoCoordinates: { lat: 40.7167, lng: 0.7167 },
      hazards: [
        { name: "Drought", status: "In-Scope", severity: "High", justification: "Delta zone." },
        { name: "Sea level rise", status: "In-Scope", severity: "Medium", justification: "Coastal." }
      ],
      taxonomyAssessment: {
        environmentalObjective: "Climate Change Adaptation",
        alignmentStatus: "Partially Aligned",
        activityType: "Adapted Activity",
        climateScenarios: { scenariosUsed: ["RCP 8.5"], timeHorizons: ["2030", "2050"], dataResolution: "Regional", justification: "Delta-specific." },
        riskScreening: { methodology: "Qualitative + Quantitative", materialRisks: ["Water Stress", "Sea level rise"], isProportionate: true },
        adaptationSolutions: { planDescription: "Salt-resistant varieties, irrigation upgrade.", substantiallyReducesRisk: true, natureBasedSolution: true, dnshCompliant: true },
        evidence: { documents: [], gapAnalysis: "" }
      },
      financialImpact: {
        stressedRevenueDropPercentage: 18,
        stressedEbitda: 1.7,
        initialLeverage: 2.86,
        stressedLeverage: 3.5,
        shadowPdIncrease: "Medium",
        postAdaptationRevenueDropPercentage: 6,
        postAdaptationEbitda: 2.0,
        postAdaptationLeverage: 3.0,
        postAdaptationShadowPd: "Low",
        transmissionChannels: []
      },
      technicalAlert: "Approved with covenants.",
      commercialPitch: "SLL recommended.",
      financingProposal: {
        productType: "SLL (Sustainability Linked Loan)",
        baseRate: "Euribor + 3%",
        sllDiscount: "-15 bps",
        maturity: "6 Years",
        covenants: ["Water use < 5000 m3/ha"],
        kpis: ["Water efficiency", "Salinity monitoring"]
      }
    }
  },
  {
    id: "op-hist-3",
    contractId: "CTR-2023-3890",
    clientName: "Costa Verde Inmobiliaria",
    businessLine: "CIB",
    assetName: "Residencial Playa Norte",
    sector: "Real Estate",
    location: "Cádiz coast, Spain",
    amount: 32.0,
    status: "Denied",
    lastUpdated: "2023-04-08T11:00:00Z",
    data: {
      companyName: "Costa Verde Inmobiliaria",
      sector: "Real Estate",
      location: "Cádiz coast, Spain",
      assetType: "Residential Development",
      loanAmount: 32.0,
      currentEbitda: 0,
      currentDebt: 0,
      propertyValue: 45
    },
    analysis: {
      riskLane: RiskLane.RED,
      vulnerabilityFactor: "High coastal exposure",
      climateThreat: "Coastal flooding, Erosion",
      geoCoordinates: { lat: 36.5271, lng: -6.2886 },
      hazards: [
        { name: "Flood (riverine, pluvial, coastal)", status: "In-Scope", severity: "High", justification: "First line to sea." },
        { name: "Sea level rise", status: "In-Scope", severity: "High", justification: "Coastal asset." }
      ],
      taxonomyAssessment: {
        environmentalObjective: "Climate Change Adaptation",
        alignmentStatus: "Not Aligned",
        activityType: "Adapted Activity",
        climateScenarios: { scenariosUsed: ["RCP 8.5"], timeHorizons: ["2050"], dataResolution: "1km", justification: "Long-term exposure." },
        riskScreening: { methodology: "Hazard modelling", materialRisks: ["Coastal flood", "Sea level rise"], isProportionate: true },
        adaptationSolutions: { planDescription: "Insufficient adaptation plan.", substantiallyReducesRisk: false, natureBasedSolution: false, dnshCompliant: false },
        evidence: { documents: [], gapAnalysis: "Critical gaps in adaptation evidence." }
      },
      financialImpact: {
        stressedRevenueDropPercentage: 35,
        stressedEbitda: 0,
        initialLeverage: 0,
        stressedLeverage: 0,
        shadowPdIncrease: "High",
        stressedAssetValueDrop: 25,
        postAdaptationRevenueDropPercentage: 20,
        postAdaptationEbitda: 0,
        postAdaptationLeverage: 0,
        postAdaptationShadowPd: "Medium",
        postAdaptationLtv: 85,
        transmissionChannels: []
      },
      technicalAlert: "Red Lane - Denied.",
      commercialPitch: "Reconsider after substantial adaptation.",
      financingProposal: {
        productType: "Standard Loan",
        baseRate: "N/A",
        sllDiscount: "",
        maturity: "N/A",
        covenants: [],
        kpis: []
      }
    }
  }
];
