---
version: "1.0.0"
name: "Fluxa AI Design System"
description: "Visual system for high-performance finance platforms, blending technical precision with deep-blue confidence."
colors:
  primary-blue: "#1237d8"
  secondary-blue: "#2454f4"
  navy-deep: "#06145b"
  slate-bg: "#f8fbff"
  emerald-accent: "#10b981"
  border-light: "rgba(148, 163, 184, 0.26)"
  text-main: "#020617"
  text-muted: "#64748b"
typography:
  display-2xl:
    fontFamily: "Inter"
    fontSize: "80px"
    fontWeight: 700
    lineHeight: "1.03"
  heading-lg:
    fontFamily: "Inter"
    fontSize: "60px"
    fontWeight: 600
    lineHeight: "1.05"
  body-lg:
    fontFamily: "Inter"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "1.6"
  label-sm:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "1"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "48px"
  xl: "96px"
rounded:
  small: "8px"
  medium: "12px"
  large: "18px"
  pill: "999px"
components:
  primary-button:
    background: "linear-gradient(to br, #2f6bff, #1237d8)"
    rounded: "18px"
    shadow: "0 18px 38px rgba(37,84,244,0.28)"
  dashboard-card:
    background: "rgba(255, 255, 255, 0.85)"
    border: "1px solid #e2e8f0"
    rounded: "18px"
    blur: "20px"
  finance-chip:
    background: "#06145b"
    color: "#ffffff"
    rounded: "18px"
motion:
  float: "float-soft 4s ease-in-out infinite"
  shimmer: "shimmer-soft 3s ease-in-out infinite"
---

## Overview
Fluxa is designed to evoke technical sophistication and financial security. It uses structural architectural lines, glassmorphism, and a hierarchical blue palette to communicate stability in AI-driven lending environments.

## Colors
The palette is anchored by Navy Deep for trust and Primary Blue for action. Cyan and Emerald accents are used strictly for status indicators like 'Live' or 'Healthy' risk signals.

## Typography
Relies exclusively on Inter. Tracking is tight (-0.065em) for large displays to create a high-end editorial feel, while labels utilize uppercase tracking (0.08em) for technical clarity.

## Spacing
A rigid 1600px container with internal gutter lines. Layouts are defined by explicit horizontal and vertical guidelines that mimic architectural blueprints.

## Layout
Uses a 'framed' approach where sections are delimited by subtle 1px slate lines and corner cross-markers. Grid-based alignment is mandatory for data cards.

## Elevation & Depth
- **Soft Depth**: 0 16px 44px rgba(15, 23, 42, 0.07) for light UI panels.
- **High Impact**: 0 30px 60px rgba(29, 78, 216, 0.34) for primary action cards.
- **Glassmorphism**: 85% opacity with 20px+ background blur.

## Shapes
Cards and buttons use a signature 18px radius. Secondary elements use 12px or 8px. This 'soft-square' aesthetic balances friendly accessibility with professional structure.

## Components
- **Action Buttons**: Double-layered buttons with internal highlights and icon-contained suffixes.
- **Status Marquee**: Infinite horizontal scrolling of monochrome logos for social proof.
- **Automation Cards**: Visualizes logic flows with vertical gradient lines and floating UI nodes.
- **Data Tiles**: High-contrast metrics with micro-sparklines.

## Motion
Motion is subtle and constant. Use 'float-soft' for hero elements to simulate lightness and 'shimmer-soft' for background grid lines to imply active processing.

## Do's and Don'ts
- **Do**: Use gradients for primary actions and background depth.
- **Do**: Maintain strict alignment with the vertical grid lines.
- **Don't**: Use harsh black (#000) for text; use Navy Deep or Slate 950.
- **Don't**: Overuse icons; keep them contained within circles or squares.

## Accessibility
- Maintain a 4.5:1 contrast ratio on all primary text against glass backgrounds.
- Interactive cards must have a visible 4px focus ring in Primary Blue.
- All dashboard visualizations must include text-based fallback descriptions.