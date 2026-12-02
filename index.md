# Panagiotis Theodoropoulos

PhD Student in Machine Learning · Georgia Tech · ACDS Lab

I am a Machine Learning PhD student in the [Autonomous Control and Decision Systems (ACDS) Lab](https://sites.gatech.edu/acds/) at Georgia Tech, advised by [Prof. Evangelos Theodorou](https://ae.gatech.edu/directory/person/evangelos-theodorou).

I focus on incorporating optimality and domain-specific structures into diffusion models, aiming to deepen theoretical insights and create scalable algorithms. My research lies at the intersection of dynamic optimal transport and stochastic optimal control, contributing mainly in the field of Schrödinger Bridge for applications in generative modeling, unpaired image translation, crowd navigation, and opinion depolarization.

In summer 2026, I was a Machine Learning Research Associate at Morgan Stanley ML Research in New York, mentored by [Wei Deng](https://scholar.google.com/citations?user=IYiyxssAAAAJ&hl=en).

- [CV (PDF)](https://panostheo98.github.io/Panagiotis_Theodoropoulos_CV.pdf)
- [Google Scholar](https://scholar.google.com/citations?user=1TNqTOYAAAAJ&hl=en)
- [GitHub](https://github.com/panostheo98)
- [LinkedIn](https://www.linkedin.com/in/panagiotis-theodoropoulos-93088a169/)
- [X](https://x.com/panostheo_)
- Email: [ptheodor3@gatech.edu](mailto:ptheodor3@gatech.edu)

Current focus: stochastic optimal control, LLM alignment, Schrödinger bridges, generative modeling, optimal transport, nonlinear diffusion models.

## Selected Publications

See my [Google Scholar](https://scholar.google.com/citations?user=1TNqTOYAAAAJ&hl=en) profile for the complete list.

### [Generalized Schrödinger Bridge on Graphs](https://arxiv.org/abs/2602.04675)

ICML 2026. **Panagiotis Theodoropoulos**, Juno Nam, Evangelos A. Theodorou, and Jaemoo Choi.

[PDF](https://arxiv.org/pdf/2602.04675) · [OpenReview](https://openreview.net/forum?id=b7BjkrfNjw)

Transportation on graphs is a fundamental challenge across many domains, where decisions must respect topological and operational constraints. Despite the need for actionable policies, existing graph-transport methods lack this expressivity. They rely on restrictive assumptions, fail to generalize across sparse topologies, and scale poorly with graph size and time horizon. To address these issues, we introduce Generalized Schrödinger Bridge on Graphs (GSBoG), a novel scalable data-driven framework for learning executable controlled continuous-time Markov chain (CTMC) policies on arbitrary graphs under state cost augmented dynamics. Notably, GSBoG learns trajectory-level policies, avoiding dense global solvers and thereby enhancing scalability. This is achieved via a likelihood optimization approach, satisfying the endpoint marginals, while simultaneously optimizing intermediate behavior under state-dependent running costs. Extensive experimentation on challenging real-world graph topologies shows that GSBoG reliably learns accurate, topology-respecting policies while optimizing application-specific intermediate state costs, highlighting its broad applicability and paving new avenues for cost-aware dynamical transport on general graphs.

```bibtex
@inproceedings{theodoropoulos2026generalized,
  title     = {Generalized Schr{\"o}dinger Bridge on Graphs},
  author    = {Panagiotis Theodoropoulos and Juno Nam and Evangelos Theodorou and Jaemoo Choi},
  booktitle = {Forty-third International Conference on Machine Learning},
  year      = {2026},
  url       = {https://openreview.net/forum?id=b7BjkrfNjw}
}
```

### [Momentum Multi-Marginal Schrödinger Bridge Matching](https://arxiv.org/abs/2506.10168)

NeurIPS 2025. **Panagiotis Theodoropoulos**, Augustinos D. Saravanos, Evangelos A. Theodorou, and Guan-Horng Liu.

[PDF](https://arxiv.org/pdf/2506.10168) · [Code](https://github.com/panostheo98/3MSBM) · [OpenReview](https://openreview.net/forum?id=C7BIQRM57T)

Understanding complex systems by inferring trajectories from sparse sample snapshots is a fundamental challenge in a wide range of domains, e.g., single-cell biology, meteorology, and economics. Despite advancements in Bridge and Flow matching frameworks, current methodologies rely on pairwise interpolation between adjacent snapshots. This hinders their ability to capture long-range temporal dependencies and potentially affects the coherence of the inferred trajectories. To address these issues, we introduce Momentum Multi-Marginal Schrödinger Bridge Matching (3MSBM), a novel matching framework that learns smooth measure-valued splines for stochastic systems that satisfy multiple positional constraints. This is achieved by lifting the dynamics to phase space and generalizing stochastic bridges to be conditioned on several points, forming a multi-marginal conditional stochastic optimal control problem. The underlying dynamics are then learned by minimizing a variational objective, having fixed the path induced by the multi-marginal conditional bridge. As a matching approach, 3MSBM learns transport maps that preserve intermediate marginals throughout training, significantly improving convergence and scalability. Extensive experimentation in a series of real-world applications validates the superior performance of 3MSBM compared to existing methods in capturing complex dynamics with temporal dependencies, opening new avenues for training matching frameworks in multi-marginal settings.

```bibtex
@inproceedings{theodoropoulos2025momentum,
  title     = {Momentum Multi-Marginal Schr{\"o}dinger Bridge Matching},
  author    = {Panagiotis Theodoropoulos and Augustinos D Saravanos and Evangelos Theodorou and Guan-Horng Liu},
  booktitle = {The Thirty-ninth Annual Conference on Neural Information Processing Systems},
  year      = {2025},
  url       = {https://openreview.net/forum?id=C7BIQRM57T}
}
```

### [Feedback Schrödinger Bridge Matching](https://arxiv.org/abs/2410.14055)

ICLR 2025 (Oral). **Panagiotis Theodoropoulos**, Nikolaos Komianos, Vincent Pacelli, Guan-Horng Liu, and Evangelos A. Theodorou.

[PDF](https://arxiv.org/pdf/2410.14055) · [Code](https://github.com/panostheo98/FSBM) · [OpenReview](https://openreview.net/forum?id=k3tbMMW8rH)

Recent advancements in diffusion bridges for distribution transport problems have heavily relied on matching frameworks, yet existing methods often face a trade-off between scalability and access to optimal pairings during training. Fully unsupervised methods make minimal assumptions but incur high computational costs, limiting their practicality. On the other hand, imposing full supervision of the matching process with optimal pairings improves scalability, however, it can be infeasible in many applications. To strike a balance between scalability and minimal supervision, we introduce Feedback Schrödinger Bridge Matching (FSBM), a novel semi-supervised matching framework that incorporates a small portion (less than 8% of the entire dataset) of pre-aligned pairs as state feedback to guide the transport map of non coupled samples, thereby significantly improving efficiency. This is achieved by formulating a static Entropic Optimal Transport (EOT) problem with an additional term capturing the semi-supervised guidance. The generalized EOT objective is then recast into a dynamic formulation to leverage the scalability of matching frameworks. Extensive experiments demonstrate that FSBM accelerates training and enhances generalization by leveraging coupled pairs guidance, opening new avenues for training matching frameworks with partially aligned datasets.

```bibtex
@inproceedings{theodoropoulos2025feedback,
  title     = {Feedback Schr{\"o}dinger Bridge Matching},
  author    = {Panagiotis Theodoropoulos and Nikolaos Komianos and Vincent Pacelli and Guan-Horng Liu and Evangelos Theodorou},
  booktitle = {The Thirteenth International Conference on Learning Representations},
  year      = {2025},
  url       = {https://openreview.net/forum?id=k3tbMMW8rH}
}
```

### [A Robust Differential Neural ODE Optimizer](https://openreview.net/forum?id=zbOSJ3CATY)

ICLR 2024. **Panagiotis Theodoropoulos**, Guan-Horng Liu, Tianrong Chen, Augustinos D. Saravanos, and Evangelos A. Theodorou.

[PDF](https://openreview.net/pdf?id=zbOSJ3CATY)

Neural networks and neural ODEs tend to be vulnerable to adversarial attacks, rendering robust optimizers critical to curb the success of such attacks. In this regard, the key insight of this work is to interpret Neural ODE optimization as a min-max optimal control problem. More particularly, we present Game Theoretic Second-Order Neural Optimizer (GTSONO), a robust game theoretic optimizer based on the principles of min-max Differential Dynamic Programming. The proposed method exhibits significant computational benefits due to efficient matrix decompositions and provides convergence guarantees to local saddle points. Empirically, the robustness of the proposed optimizer is demonstrated through greater robust accuracy compared to benchmark optimizers when trained on clean images. Additionally, its ability to provide a performance increase when adapted to an already existing adversarial defense technique is also illustrated. Finally, the superiority of the proposed update law over its gradient based counterpart highlights the potential benefits of incorporating robust optimal control paradigms into adversarial training methods.

```bibtex
@inproceedings{theodoropoulos2024a,
  title     = {A Robust Differential Neural {ODE} Optimizer},
  author    = {Panagiotis Theodoropoulos and Guan-Horng Liu and Tianrong Chen and Augustinos D Saravanos and Evangelos Theodorou},
  booktitle = {The Twelfth International Conference on Learning Representations},
  year      = {2024},
  url       = {https://openreview.net/forum?id=zbOSJ3CATY}
}
```

## News

- Oct 2026: [PreSTO: Predictive Subtree Prefetching for Fast LLM Power Sampling](https://arxiv.org/abs/2610.13171) is now on arXiv.
- Sep 2026: [Explore Broadly, Reason Sharply: Push Small Models toward the Frontier via Sampling](https://arxiv.org/abs/2609.38104) is now on arXiv.
- Summer 2026: I was a Machine Learning Research Associate at Morgan Stanley ML Research in New York, mentored by [Wei Deng](https://scholar.google.com/citations?user=IYiyxssAAAAJ&hl=en).
- Apr 2026: [Generalized Schrödinger Bridge on Graphs](https://arxiv.org/abs/2602.04675) was accepted at ICML 2026.
- Jun 2025: [Momentum Multi-Marginal Schrödinger Bridge Matching](https://arxiv.org/abs/2506.10168) was accepted at NeurIPS 2025.
- Feb 2025: [Feedback Schrödinger Bridge Matching](https://arxiv.org/abs/2410.14055) was accepted as an oral presentation at ICLR 2025.
- Jan 2024: [A Robust Differential Neural ODE Optimizer](https://openreview.net/forum?id=zbOSJ3CATY) was accepted at ICLR 2024.

## Selected Research

My research spans four main areas that contribute to a principled understanding of deep learning systems and their optimization dynamics:

1. Game-Theoretical Robust Optimization for Deep Learning: ICLR 2024, A Robust Differential Neural ODE Optimizer
2. Diffusion Models for Generative Modeling: ICLR 2025 Oral, Feedback Schrödinger Bridge Matching
3. Multi-Marginal Diffusion Models for Time-Series Imputation and Biological Sequencing: NeurIPS 2025, Momentum Multi-Marginal Schrödinger Bridge Matching
4. Stochastic Optimal Control on General Graph Topologies: ICML 2026, Generalized Schrödinger Bridge on Graphs
## Service

Peer review service for machine learning conferences, workshops, and journals.

- Reviewer, International Conference on Machine Learning (ICML), since 2025.
- Reviewer, International Conference on Learning Representations (ICLR), since 2025.
- Reviewer, AAAI Conference on Artificial Intelligence (AAAI), since 2026.
- Reviewer, Transactions on Machine Learning Research (TMLR), since 2026.
- Reviewer, New Frontiers in Learning, Control, and Dynamical Systems workshop at ICML 2023.
- Reviewer, Workshop on Combining Theory and Benchmarks: Towards A Virtuous Cycle to Understand and Guarantee Foundation Model Performance (CTB@ICML 2026).
- Reviewer, Engineering Applications of Artificial Intelligence.

## Invited Talks

- Mar 2026: “Stochastic Optimal Control and Optimal Transport for Generative Modeling,” Morgan Stanley ML Research Speaker Series.

## Teaching Experience

Head Teaching Assistant · Georgia Institute of Technology. COE 2001: Statics · Spring 2025.

- Led weekly recitations for more than 50 students.
- Supported course coordination and prepared homework grading rubrics.

Last updated Dec 2, 2026. HTML version: https://panostheo98.github.io/
