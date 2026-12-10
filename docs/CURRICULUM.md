# Eigenfolio curriculum

Nine chapters in three groups. Each plate has one interactive object, one equation that moves with it, one **prediction** (with the correct answer and the misconception it targets), and one **finance** reading.

Group one: **Space** (chapters 1 to 3). Group two: **Change and chance** (4 to 6). Group three: **Learning** (7 to 9).

Plate counts are indicative. A prediction listed here is a seed: write the final wording in the plate, and register every factual statement as a claim.

---

## 1. Vectors (3 plates)

**Goal:** see a vector as both an arrow and a list of numbers; read the dot product as alignment.
**Prerequisites:** none.

- **1.1 Arrows and lists.** Drag a 3D vector; coordinates and norm update. Finance: a vector of asset returns.
- **1.2 The dot product as a shadow.** Drag two vectors; the projection shadow and the angle appear. a·b = |a||b|cos θ.
- **1.3 Weights on a simplex.** Portfolio weights that sum to 1 form a triangle; portfolio return is w·r.

**Misconceptions:** the dot product is a vector (it is a number); perpendicular means "unrelated" (it means zero alignment).
**Predict seed:** "If two vectors are perpendicular, what is their dot product?" Answer: 0.

## 2. Matrices (4 plates)

**Goal:** a matrix is a function that moves space; its columns are where the basis vectors land.
**Prerequisites:** 1.

- **2.1 Where do the basis vectors land?** Drag the images of the basis vectors; the grid bends.
- **2.2 Determinant is volume.** The unit cube becomes a parallelepiped; signed volume equals det A; a collapse to zero shows rank loss.
- **2.3 Order matters.** Compose two transformations in both orders; AB differs from BA.
- **2.4 Matrices acting on portfolios.** Asset returns across scenarios as R·w.

**Misconceptions:** matrix multiplication commutes; det = 0 means "small" (it means space is flattened).
**Predict seed:** "If det A = 0, what happens to the unit square?" Answer: it collapses onto a line or a point.

## 3. Eigenvectors and SVD (4 plates) — the vertical slice

**Goal:** find the directions a matrix only stretches, and read any matrix as rotate, stretch, rotate.
**Prerequisites:** 1, 2.

- **3.1 A matrix reshapes space.** The unit sphere becomes an ellipsoid; for a symmetric matrix the semi-axes are the eigenvalues along the eigenvectors. (This is also the landing demo.)
- **3.2 Directions that do not turn.** Sweep a vector around the circle; watch the angle between v and Av; it hits zero at an eigenvector. Characteristic polynomial det(A − λI).
- **3.3 Rotate, stretch, rotate.** SVD A = UΣVᵀ played as three stages; singular values are the semi-axes.
- **3.4 Finding the dominant direction.** PCA on a cloud of synthetic returns; principal axes are eigenvectors of the covariance; explained variance bars. Finance: the first component behaves like a market factor.

**Misconceptions:** every matrix has real eigenvectors (rotations do not); eigenvectors are unique (only up to scale, and not at all for repeated eigenvalues); singular values equal eigenvalues (only for symmetric positive semidefinite).
**Predict seed:** "If you double the second eigenvalue of a symmetric matrix, what happens to the determinant?" Answer: it doubles (det equals the product of the eigenvalues).

## 4. Gradients (4 plates)

**Goal:** a derivative is a local slope; the gradient points uphill; the chain rule is derivatives flowing through a graph.
**Prerequisites:** 1.

- **4.1 Slope under a microscope.** Secant lines become the tangent as h shrinks.
- **4.2 The gradient points uphill.** A 3D surface with level curves; the gradient is perpendicular to the contour.
- **4.3 The chain rule as a graph.** A small computation graph with derivatives flowing backward.
- **4.4 Sensitivity of portfolio value.** Partial derivatives as "how much does the value move per unit change in this input".

**Misconceptions:** a zero gradient means a minimum (it can be a maximum or a saddle); the gradient is a direction in input space, not output space.
**Predict seed:** "At the top of a hill, what is the gradient?" Answer: zero.

## 5. Probability (4 plates)

**Goal:** distributions, expectation, variance, independence, Bayes, and why the bell curve appears.
**Prerequisites:** 1.

- **5.1 Sampling builds a shape.** Samples fall and build a histogram that converges to the density.
- **5.2 The bell emerges.** Sums of non-normal variables approach a Gaussian (CLT).
- **5.3 Bayes as areas.** A base-rate picture where areas resize as evidence changes.
- **5.4 Two variables together.** A joint Gaussian cloud with its marginals and a correlation slider.

**Misconceptions:** base-rate neglect; "independent" and "uncorrelated" are the same (they are not, except for jointly Gaussian variables); the CLT needs finite variance.
**Predict seed:** "A test is 95 percent accurate and the condition affects 1 percent of people. A positive result means roughly what chance of having it?" Answer: about 16 percent (using 95 percent sensitivity and specificity).

## 6. Covariance and risk (3 plates)

**Goal:** covariance as the shape of a cloud; portfolio risk as a quadratic form.
**Prerequisites:** 3, 5.

- **6.1 Spread and tilt.** Covariance matrix from a cloud; the ellipse's tilt is the correlation.
- **6.2 The risk ellipsoid (exemplar).** Σ from volatilities and correlations; the set where wᵀΣw is constant is an ellipsoid; portfolio volatility and the minimum-variance portfolio.
- **6.3 Diversification.** Two-asset frontier; portfolio risk falls below the weighted average of the risks when correlation is below 1.

**Misconceptions:** low correlation means low risk; covariance and correlation are the same thing (covariance has units); correlation implies causation.
**Predict seed:** "If correlation between two assets rises to 0.9, does the ellipse of equal risk get thinner and longer, or rounder?" Answer: thinner and longer (diversification benefit shrinks).

## 7. Estimation and regression (4 plates)

**Goal:** fitting a model is choosing the parameters that make the data least surprising.
**Prerequisites:** 5, 6.

- **7.1 Slide the bell over the data.** Maximum likelihood for a Gaussian; the likelihood surface updates.
- **7.2 Least squares as springs.** Residuals as springs; the best line minimises total energy.
- **7.3 Too simple, too wild.** Polynomial degree versus bias and variance.
- **7.4 Beta.** Regressing an asset on the market: slope equals cov(r, m) divided by var(m).

**Misconceptions:** more flexible always fits better in a useful way (it overfits); R-squared measures truth.
**Predict seed:** "As polynomial degree grows, what happens to error on the training data, and on new data?" Answer: training error falls steadily; new-data error falls then rises.

## 8. Optimization (4 plates)

**Goal:** minimising a function by following its slope, and why the shape of the bowl matters.
**Prerequisites:** 3, 4.

- **8.1 Rolling downhill.** Gradient descent on a 3D surface.
- **8.2 The learning rate.** Too small, just right, too large; on an elongated bowl (ellipsoid from chapter 3) descent zigzags because the condition number is large.
- **8.3 Momentum and Adam.** Optimisers racing on the same surface.
- **8.4 Constraints and Lagrange.** Gradients align at the constrained optimum; the minimum-variance portfolio with weights summing to 1.

**Misconceptions:** a bigger learning rate is faster; the nearest minimum is the global one.
**Predict seed:** "On a long thin bowl, why does plain gradient descent zigzag?" Answer: the gradient points across the bowl, not along it (large condition number).

## 9. Information (3 plates)

**Goal:** surprise, entropy and the loss functions of machine learning.
**Prerequisites:** 5.

- **9.1 Surprise and entropy.** Surprise is −log p; entropy is average surprise; certainty versus uncertainty bars.
- **9.2 Cross-entropy and KL.** The gap between a true and a modelled distribution; why it is the classification loss.
- **9.3 Kelly and log growth.** Betting fractions that maximise long-run growth.

**Misconceptions:** entropy is "disorder"; KL divergence is a distance (it is not symmetric).
**Predict seed:** "Which has higher entropy, a fair coin or a coin that lands heads 90 percent of the time?" Answer: the fair coin.

---

## Engine additions by chapter (for planning)

| Chapter | New engine needs                                                                       |
| ------- | -------------------------------------------------------------------------------------- |
| 1, 2    | Vector and matrix ops, determinant, inverse with condition check                       |
| 3       | Symmetric eigen (Jacobi), SVD (one-sided Jacobi), PCA, eigenvector tracking            |
| 4       | Numerical and symbolic differentiation, surfaces, tiny autodiff graph                  |
| 5       | Seeded PRNG, distributions (pdf, cdf, sampling), histogram binning                     |
| 6       | Covariance, correlation, quadratic forms, PSD validation, constrained minimum variance |
| 7       | Least squares via QR, likelihood functions, polynomial features                        |
| 8       | Optimisers (GD, momentum, Adam), line search, Lagrange conditions                      |
| 9       | Safe logarithms (handle 0 log 0), entropy, KL, cross-entropy, Kelly                    |
