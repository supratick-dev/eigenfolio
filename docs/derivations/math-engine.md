# Math engine derivations

## 1. Closed-form 2×2 symmetric eigenvalues

For a symmetric $2 \times 2$ matrix

$$
A = \begin{pmatrix} a & b \\ b & c \end{pmatrix},
$$

the characteristic polynomial is

$$
\det(A - \lambda I) = (\lambda - a)(\lambda - c) - b^2 = \lambda^2 - (a + c)\lambda + (ac - b^2) = 0.
$$

With $\operatorname{tr}(A) = a + c$ and discriminant

$$
\Delta = \sqrt{(a + c)^2 - 4(ac - b^2)} = \sqrt{(a - c)^2 + 4b^2} = \operatorname{hypot}(a - c, 2b),
$$

using `hypot` avoids intermediate overflow/underflow. The eigenvalues in descending order are

$$
\lambda_1 = \frac{(a + c) + \Delta}{2}, \qquad \lambda_2 = \frac{(a + c) - \Delta}{2}.
$$

For the eigenvector of $\lambda_1$, $(A - \lambda_1 I)v = 0$ gives two rows: $(a - \lambda_1, b)$ and $(b, c - \lambda_1)$. Choosing the row with larger $|m_{ii} - \lambda_1|$ avoids catastrophic cancellation when $b \to 0$.

*(Cross-checked with SymPy in `services/api/tests/test_math_ref.py::test_sympy_exact_2x2_eigenvalues`.)*

## 2. Jacobi rotation angle

A Givens rotation $R(p, q, \theta)$ in the $(p, q)$ plane transforms the symmetric $2 \times 2$ submatrix $\begin{pmatrix} a_{pp} & a_{pq} \\ a_{pq} & a_{qq} \end{pmatrix}$ via $R^\top A R$. The new $(p, q)$ entry is

$$
a'_{pq} = \frac{a_{qq} - a_{pp}}{2}\sin(2\theta) + a_{pq}\cos(2\theta).
$$

Setting $a'_{pq} = 0$ yields

$$
\tau := \frac{a_{qq} - a_{pp}}{2 a_{pq}} = \cot(2\theta) = \frac{1 - t^2}{2t}, \qquad t = \tan\theta.
$$

Solving $t^2 + 2\tau t - 1 = 0$ for the smaller-magnitude root ($|\theta| \le \pi/4$) gives

$$
t = \frac{\operatorname{sgn}(\tau)}{|\tau| + \sqrt{1 + \tau^2}}, \qquad c = \frac{1}{\sqrt{1 + t^2}}, \qquad s = tc.
$$

*(Verified symbolically with SymPy in `services/api/tests/test_math_ref.py::test_sympy_jacobi_rotation_annihilates_off_diagonal`.)*

## 3. Why one-sided Jacobi avoids squaring the condition number

Forming the normal matrix $G = A^\top A$ squares every singular value ($\sigma_i(G) = \sigma_i(A)^2$), so the condition number squares:

$$
\kappa(A^\top A) = \frac{\sigma_{\max}^2}{\sigma_{\min}^2} = \kappa(A)^2.
$$

In IEEE-754 `float64` ($\epsilon_{\text{mach}} \approx 2.2 \times 10^{-16}$), any matrix with $\kappa(A) \gtrsim 10^8$ loses all significant digits in $\sigma_{\min}^2$ when $A^\top A$ is formed explicitly.

One-sided Jacobi (Hestenes) operates directly on the columns of $A$: it computes pairwise inner products $a_p^\top a_q$ and applies Givens rotations $A \leftarrow A R(p, q, \theta)$ until the columns of $A V$ are mutually orthogonal. The singular values are the Euclidean norms $\| (AV)_j \|_2$ directly, preserving relative accuracy for small singular values without ever forming $A^\top A$.
