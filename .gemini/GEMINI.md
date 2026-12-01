# Blueward Design System (BDS v2.1) - Gemini Agent Rules

## 1. Core Principle
Blueward Design System (BDS v2.1) is an enterprise SOC Sentinel & SAP Clean Core component library.
Never write raw HTML elements or arbitrary Tailwind utility soups. Always import official BDS components.

## 2. Mandatory Component Mapping
- Table: `BdsDataTable` / `BdsCrudTable` / `BdsTelemetryTable`
- Button: `BdsButton`
- Input / Search: `BdsInput` / `BdsValueHelp`
- Select: `BdsSelect`
- Modal / Slide-Over: `BdsModal` / `BdsSlideOverDrawer` / `BdsRcaDrawer`
- Layout Splitter: `BdsSplitPane`
- Telemetry Loading: `BdsRadarSkeleton`
- Monitoring & Status: `BdsStatusBeacon` / `BdsMetricGauge` / `BdsNodeMonitorCard` / `BdsIncidentBanner`

## 3. Theme Engine
BDS v2.1 utilizes an Astryx cascade-driven zero-rerender CSS theme engine (`bdsThemeEngine.js`).
Use `applyTheme('sapphireOps' | 'sentinelCyber' | 'sapHorizon' | 'darkVoid')`.
Never wrap entire applications in heavy re-rendering React contexts when switching themes.
