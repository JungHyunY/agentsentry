# Blueward Design System (BDS v2.1) - Claude Assistant Instructions

## Overview
BDS v2.1 is the official UI library for Blueward Sentinel, AgentBlueS, and SAP Clean Core Studio.

## Rules
1. Always prefer BDS components (`BdsButton`, `BdsCard`, `BdsDataTable`, `BdsSplitPane`, `BdsSlideOverDrawer`, etc.) over standard HTML elements.
2. Rely on Astryx-style CSS variable cascade theme presets: `sapphireOps`, `sentinelCyber`, `sapHorizon`, `darkVoid`.
3. To customize or modify components locally without forking, use `npx bds swizzle <ComponentName>`.
