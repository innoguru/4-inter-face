# Four Fits Framework: Data Schema, Digital Twin Simulation, and Regression Analysis

## Executive Summary

This report presents a comprehensive data schema and analytical framework for the **Four Fits** model — Business-Market Fit (BMF), Channel-Model Fit (CBF), Product-Channel Fit (PCF), and Product-Market Fit (PMF) — designed to support digital twin development and strategic simulation. Based on Brian Balfour's Four Fits framework and Christoph Janz's customer archetype model, we developed a unified JSON data schema, executed Monte Carlo simulations with 5,000 iterations per model (20,000 total), performed multi-method regression analysis (OLS, Ridge, Random Forest), and ran five digital twin archetype scenarios.

The key findings reveal that **BMF is the most common bottleneck** (51.6% of simulated companies), **CBF exhibits the highest score variance** (σ = 0.2123), and **PCF is the most consistently achievable fit** (weakest in only 3.9% of cases). The composite four-fits score across 5,000 simulated companies averages **0.624** with a coherence index of **0.865**, suggesting that most companies achieve moderate alignment across all four dimensions.

---

## 1. Data Schema for Digital Twin Development

The unified data schema (`data_schema.json`) follows JSON Schema Draft-07 and is designed to serve as the canonical data contract for any digital twin implementation of the Four Fits framework. The schema captures inputs, outputs, weights, and metadata for each fit model, along with composite scoring and simulation metadata.

### 1.1 Schema Architecture

The schema is organized hierarchically with a root object containing the following top-level entities:

| Entity | Purpose | Key Fields |
|--------|---------|------------|
| `company_id` | Unique identifier for the modeled entity | String UUID |
| `timestamp` | ISO 8601 snapshot timestamp | DateTime |
| `scenario_id` | Simulation scenario label | String |
| `bmf` | Business-Market Fit model | inputs, outputs, weights |
| `cbf` | Channel-Model Fit model | inputs, outputs, weights |
| `pcf` | Product-Channel Fit model | inputs, outputs, weights |
| `pmf` | Product-Market Fit model | inputs, outputs, weights |
| `composite` | Aggregated four-fits assessment | overall_score, weakest_fit, coherence |
| `simulation_metadata` | Simulation run configuration | iterations, regression_model, parameters |

### 1.2 Input Parameters Across Models

The four models collectively require **25 unique input parameters** spanning financial metrics, channel characteristics, product attributes, and market dynamics:

| Model | Parameter | Type | Range | Unit |
|-------|-----------|------|-------|------|
| BMF | `arpu` | number | [1, ∞) | USD/year |
| BMF | `total_customers_in_market` | integer | [0, ∞) | count |
| BMF | `capture_pct` | number | [0.0, 1.0] | ratio |
| BMF | `num_expansions_needed` | integer | [0, ∞) | count |
| BMF | `network_effects` | boolean | true/false | — |
| CBF | `arpu` | number | [0, ∞) | USD/year |
| CBF | `cac` | number | [0, ∞) | USD |
| CBF | `cac_payback_months` | number | [0, ∞) | months |
| CBF | `primary_channel_type` | enum | 4 values | — |
| PCF | `top_channel_pct` | number | [0.0, 1.0] | ratio |
| PCF | `time_to_value_score` | number | [0.0, 1.0] | score |
| PCF | `value_prop_breadth` | number | [0.0, 1.0] | score |
| PCF | `channel_rule_compliance` | number | [0.0, 1.0] | score |
| PCF | `channel_growth_rate` | number | [0.0, ∞) | ratio |
| PCF | `channel_cac_trend` | number | [-1.0, 1.0] | trend |
| PMF | `retention_rate` | number | [0.0, 1.0] | ratio |
| PMF | `nps` | integer | [-100, 100] | score |
| PMF | `weekly_active_pct` | number | [0.0, 1.0] | ratio |
| PMF | `yoy_arr_growth` | number | [0.0, ∞) | ratio |
| PMF | `customers` | integer | [0, ∞) | count |
| PMF | `organic_pct` | number | [0.0, 1.0] | ratio |
| PMF | `gross_margin` | number | [0.0, 1.0] | ratio |
| PMF | `burn_multiple` | number | [0.0, ∞) | ratio |
| PMF | `cac_payback_months` | number | [0.0, ∞) | months |
| PMF | `stage` | enum | 4 values | — |

Note that `arpu` and `cac_payback_months` appear in multiple models, creating natural cross-model dependencies that the digital twin can exploit for consistency validation.

### 1.3 Shared Parameters and Cross-Model Dependencies

Two parameters bridge multiple models, creating important coupling points for digital twin coherence:

**ARPU** connects BMF (archetype alignment) and CBF (channel-model alignment), meaning changes to pricing strategy simultaneously affect both business-market viability and channel economics. **CAC payback months** connects CBF (payback score) and PMF (efficiency score), linking acquisition efficiency to overall product-market fit assessment.

---

## 2. Model Formulations

### 2.1 BMF — Business-Market Fit

The BMF model evaluates whether a business model can plausibly reach $100M+ in annual revenue within a given market. The composite score is a weighted sum of three sub-scores:

> **BMF = 0.50 × threshold_score + 0.25 × archetype_alignment + 0.25 × expansion_risk**

The **threshold score** measures potential revenue (ARPU × market size × capture rate) against a $100M benchmark. **Archetype alignment** checks whether the ARPU falls within one of Janz's five customer archetypes (flies, mice, rabbits, moose, elephants). **Expansion risk** penalizes models requiring multiple market expansions.

### 2.2 CBF — Channel-Model Fit

The CBF model assesses whether the acquisition channel strategy is economically viable given the business model's unit economics:

> **CBF = 0.40 × arpu_cac_ratio + 0.30 × danger_zone_distance + 0.30 × payback_score**

The **ARPU/CAC ratio** is normalized against a 3:1 target. The **danger zone distance** penalizes companies with ARPU in the $1K–$5K range where no natural channel dominates. The **payback score** rewards faster CAC recovery (under 12 months).

### 2.3 PCF — Product-Channel Fit

The PCF model measures how well product attributes align with the primary distribution channel:

> **PCF = 0.40 × channel_concentration + 0.35 × attribute_alignment + 0.25 × channel_health**

**Channel concentration** rewards power-law distribution (≥70% from top channel). **Attribute alignment** combines time-to-value, value proposition breadth, and channel rule compliance. **Channel health** tracks growth rate and CAC trends.

### 2.4 PMF — Product-Market Fit

The PMF model is the most complex, with 10 input parameters and stage-dependent weights:

> **PMF = w_s × satisfaction + w_d × demand + w_e × efficiency**

The weights shift across stages: nascent companies weight satisfaction at 50%, while strong/extreme companies weight efficiency at 40%. This reflects the reality that early-stage companies should prioritize retention and NPS, while later-stage companies must demonstrate unit economic efficiency.

| Stage | Satisfaction (w_s) | Demand (w_d) | Efficiency (w_e) |
|-------|-------------------|-------------|------------------|
| Nascent | 0.50 | 0.30 | 0.20 |
| Developing | 0.30 | 0.45 | 0.25 |
| Strong | 0.25 | 0.35 | 0.40 |
| Extreme | 0.25 | 0.35 | 0.40 |

---

## 3. Monte Carlo Simulation Results

Each model was independently simulated with 5,000 Monte Carlo iterations using uniformly distributed random inputs within realistic parameter ranges. An additional 5,000-iteration composite simulation generated correlated company profiles across all four models simultaneously.

### 3.1 Individual Model Statistics

| Model | Mean Score | Std Dev | Min | Max | Distribution Shape |
|-------|-----------|---------|-----|-----|-------------------|
| BMF | 0.8753 | 0.0897 | ~0.35 | 1.00 | Multi-modal (5 peaks) |
| CBF | 0.4921 | 0.2123 | ~0.05 | ~0.95 | Broad, near-uniform |
| PCF | 0.6090 | 0.1471 | ~0.15 | ~0.95 | Approximately normal |
| PMF | 0.5865 | 0.0923 | ~0.25 | ~0.85 | Normal (bell curve) |

The **BMF model exhibits a distinctive multi-modal distribution** with five peaks corresponding to the five customer archetypes. Because the archetype alignment sub-score is binary (1.0 or 0.3/0.5), and the threshold score saturates at 1.0 for most large-market scenarios, the BMF score clusters around discrete values determined primarily by the number of expansions needed (0–4).

The **CBF model shows the highest variance** (σ = 0.2123), reflecting the wide range of possible ARPU-CAC-channel combinations and the binary nature of the danger zone penalty. This makes CBF the most sensitive model to input configuration.

The **PMF model produces the tightest distribution** (σ = 0.0923) despite having the most inputs (10), because the many sub-score components create a natural averaging effect that compresses the output range.

### 3.2 Composite Simulation (N=5,000 Correlated Companies)

The composite simulation generated realistic company profiles where inputs were correlated (e.g., high-ARPU companies were matched with enterprise channels). Key statistics:

| Metric | Value |
|--------|-------|
| Mean Overall Score | 0.6242 |
| Median Overall Score | 0.6222 |
| Std Dev | 0.0728 |
| Min | 0.3876 |
| Max | 0.8660 |
| Mean Coherence | 0.8645 |

### 3.3 Bottleneck Analysis

The most critical finding for digital twin applications is the **bottleneck distribution** — which fit is most commonly the weakest link:

| Weakest Fit | Frequency | Percentage |
|-------------|-----------|------------|
| BMF | 2,579 | 51.6% |
| CBF | 1,534 | 30.7% |
| PMF | 694 | 13.9% |
| PCF | 193 | 3.9% |

**BMF is the most common bottleneck** in over half of all simulated companies, primarily because the archetype alignment penalty and expansion risk create sharp score drops. This suggests that digital twin interventions should prioritize business model and market selection as the highest-leverage strategic decision.

---

## 4. Regression Analysis Results

Three regression methods were applied to each model: Ordinary Least Squares (OLS) for interpretability, Ridge regression for regularized coefficients, and Random Forest for non-linear feature importance.

### 4.1 Model Explainability (R-Squared)

| Model | OLS R² | Interpretation |
|-------|--------|---------------|
| BMF | 0.9999 | Near-perfect linear fit; model is essentially deterministic |
| PCF | 0.9341 | Highly explainable; linear relationships dominate |
| PMF | 0.8563 | Good fit; some non-linear interactions from stage weights |
| CBF | 0.8353 | Good fit; danger zone creates non-linearity |

The BMF model achieves R² ≈ 1.0 because its formula is a simple weighted linear combination of sub-scores that are themselves monotonic transformations of inputs. The CBF model has the lowest R² due to the categorical danger zone penalty, which introduces a non-linear step function.

### 4.2 Top Drivers by Model (Random Forest Feature Importance)

| Model | Top Driver | Importance | Second Driver | Importance |
|-------|-----------|------------|---------------|------------|
| BMF | `num_expansions_needed` | 0.990 | `total_customers_in_market` | 0.007 |
| CBF | `cac` | — | `arpu` | — |
| PCF | `top_channel_pct` | 0.715 | `channel_growth_rate` | 0.078 |
| PMF | `yoy_arr_growth` | 0.265 | `retention_rate` | 0.139 |

**BMF is almost entirely driven by `num_expansions_needed`** (importance = 0.990). This is because the threshold score saturates at 1.0 for most market-size combinations, and archetype alignment is determined by ARPU alone. The expansion risk sub-score, weighted at 0.25, creates the primary source of variance.

**PCF is dominated by `top_channel_pct`** (importance = 0.715), confirming Balfour's thesis that channel concentration is the strongest signal of product-channel fit. The correlation between `top_channel_pct` and the PCF score is 0.82.

**PMF has the most distributed importance** across its 10 inputs, with `yoy_arr_growth` (0.265), `retention_rate` (0.139), and `customers` (0.122) as the top three. Stage variables contribute negligibly (<1% each), suggesting that the stage-dependent weight shift has minimal impact on score variance relative to the underlying metrics.

### 4.3 OLS Coefficient Analysis

The OLS coefficients reveal the marginal impact of each standardized input on the fit score:

**BMF OLS Coefficients:**
- `num_expansions_needed`: **-0.0625** (each additional expansion reduces BMF by 0.0625)
- `capture_pct`: +0.0013 (minimal impact due to threshold saturation)
- `arpu`: ~0 (negligible linear effect; impact is through archetype alignment)

**PMF OLS Coefficients (top 5):**
- `yoy_arr_growth`: **+0.0446** (strongest positive driver)
- `retention_rate`: +0.0325
- `burn_multiple`: **-0.0281** (strongest negative driver)
- `cac_payback_months`: -0.0272
- `gross_margin`: +0.0266

---

## 5. Digital Twin Scenario Analysis

Five company archetypes were modeled to demonstrate the digital twin's scenario simulation capability:

### 5.1 Scenario Results

| Scenario | BMF | CBF | PCF | PMF | Overall | Weakest | Coherence |
|----------|-----|-----|-----|-----|---------|---------|-----------|
| SaaS Startup (Nascent) | 0.438 | 0.783 | 0.730 | 0.569 | 0.630 | BMF | 0.864 |
| Growth-Stage B2B | 0.688 | 0.900 | 0.826 | 0.742 | 0.789 | BMF | 0.919 |
| Enterprise Platform | 0.781 | 0.900 | 0.749 | 0.721 | 0.788 | PMF | 0.932 |
| Consumer Viral App | 0.513 | 0.950 | 0.915 | 0.729 | 0.777 | BMF | 0.826 |
| Marketplace (Strong PMF) | 0.838 | 0.685 | 0.817 | 0.796 | 0.784 | CBF | 0.941 |

### 5.2 Scenario Insights

The **SaaS Startup** scenario shows the classic early-stage pattern: strong channel economics (CBF = 0.783) but weak business-market validation (BMF = 0.438). The digital twin recommends focusing on market sizing validation and archetype alignment before scaling acquisition spend.

The **Growth-Stage B2B** scenario achieves the highest overall score (0.789) with the most balanced profile. CBF leads at 0.900, indicating strong content-inbound channel economics with a 3.3:1 ARPU/CAC ratio.

The **Consumer Viral App** scenario shows the widest fit gap (CBF = 0.950 vs. BMF = 0.513), resulting in the lowest coherence (0.826). While virality drives excellent channel economics, the low ARPU ($10) requires massive scale to reach the $100M threshold, creating BMF risk.

The **Marketplace** scenario achieves the highest coherence (0.941), with all four scores between 0.685 and 0.838. The weakest fit is CBF (0.685) because the $2,000 ARPU falls in the danger zone between paid and content-inbound channels.

---

## 6. Implications for Digital Twin Development

### 6.1 Recommended Digital Twin Architecture

Based on the analysis, the digital twin should implement the following components:

| Component | Purpose | Implementation |
|-----------|---------|---------------|
| **Input Layer** | Validate and normalize 25 parameters | JSON Schema validation against `data_schema.json` |
| **Model Engine** | Calculate all 4 fit scores | Deterministic functions per model formulations |
| **Simulation Engine** | Monte Carlo and sensitivity analysis | Configurable N, parameter distributions |
| **Regression Engine** | Real-time feature importance | Pre-trained RF models, updated periodically |
| **Scenario Manager** | Define and compare company archetypes | Template library with parameter presets |
| **Composite Scorer** | Aggregate, coherence, bottleneck detection | Weighted mean + std-based coherence |
| **Visualization Layer** | Heatmaps, radar charts, distributions | Interactive dashboards |

### 6.2 Key Design Considerations

The **BMF model's multi-modal distribution** means that simple Gaussian assumptions will fail; the digital twin should use kernel density estimation or mixture models for BMF score forecasting. The **CBF danger zone** creates a non-linear discontinuity that requires special handling in gradient-based optimization. The **PMF stage-dependent weights** introduce a discrete state variable that changes the model's behavior; the digital twin should support stage transitions as a first-class event.

### 6.3 Cross-Model Coupling

The shared parameters (`arpu`, `cac_payback_months`) create natural coupling points. When the digital twin user adjusts ARPU, the system should simultaneously update BMF (archetype alignment, threshold score) and CBF (ARPU/CAC ratio, danger zone distance), displaying the cascading impact across all four fits in real time.

---

## 7. Files and Deliverables

| File | Description |
|------|-------------|
| `data_schema.json` | Unified JSON Schema for all 4 fit models |
| `BMF/` | BMF simulation data, plots, and regression results |
| `CBF/` | CBF simulation data, plots, and regression results |
| `PCF/` | PCF simulation data, plots, and regression results |
| `PMF/` | PMF simulation data, plots, and regression results |
| `cross_model_summary.csv` | Comparative statistics across all models |
| `scenario_results.csv` | Digital twin scenario simulation results |
| `composite_simulation.csv` | 5,000-row composite Monte Carlo dataset |
| `composite_regression.json` | Cross-model regression analysis |
| `cross_model_comparison.png` | Violin and bar chart comparison |
| `r_squared_comparison.png` | Model explainability comparison |
| `four_fits_radar.png` | Dimensional coverage radar chart |
| `scenario_heatmap.png` | Digital twin scenario heatmap |
| `scenario_radar_profiles.png` | Individual scenario radar profiles |
| `composite_analysis.png` | Composite score distribution and bottleneck pie |
| `inter_fit_correlation.png` | Inter-fit correlation matrix |

---

*Report generated on February 24, 2026. All simulations used N=5,000 iterations with fixed random seed (42) for reproducibility.*
