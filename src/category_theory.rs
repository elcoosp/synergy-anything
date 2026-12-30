//! # Category Theory Kernel — Enterprise Alignment Primitives
//!
//! This module implements the algebraic substrate on which the Synergy
//! Governance Pipeline is founded. It is intentionally, studiously, and
//! defensibly over-engineered.
//!
//! Please do not refactor it. The abstractions have been reviewed by the
//! Naming Committee, and the Naming Committee has reviewed them back.
//!
//! Every stage of the pipeline is lawfully equivalent to the identity
//! function. This has been verified. Twice. In a meeting.

#![allow(dead_code)]

// ---------------------------------------------------------------------------
// 0. The Aligned Category
// ---------------------------------------------------------------------------

/// `Synergy<T>` is the aligned category. It is an endofunctor, an applicative,
/// a monad, a comonad, and — for all accounting purposes — a bifunctor.
///
/// It has one object and one morphism, which is the most governable possible
/// category: nothing can go wrong, and nothing can go right.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Synergy<T> {
    value: T,
}

impl<T> Synergy<T> {
    /// `pure :: a -> m a` — inserts a value into the aligned category.
    pub fn pure(value: T) -> Self {
        Synergy { value }
    }

    /// The co-unitor. Also known as `extract` in a comonadic context and
    /// "just the string" in a pragmatic context.
    pub fn into_inner(self) -> T {
        self.value
    }
}

/// An **endofunctor** `F : C -> C`.
///
/// Our category `C` has exactly one object (`String`), so the type-changing
/// functor law is satisfied vacuously. This is the most robust way to satisfy
/// a law.
pub trait Endofunctor: Sized {
    type Object;

    /// Destructures the endofunctor without applying any functorial action.
    fn into_object(self) -> Self::Object;

    /// `fmap :: (a -> a) -> F a -> F a`
    fn fmap<F>(self, f: F) -> Self
    where
        F: FnOnce(Self::Object) -> Self::Object;
}

impl<T> Endofunctor for Synergy<T> {
    type Object = T;

    fn into_object(self) -> T {
        self.value
    }

    fn fmap<F>(self, f: F) -> Self
    where
        F: FnOnce(T) -> T,
    {
        Synergy { value: f(self.value) }
    }
}

/// An **applicative** functor. `ap` is a default method that delegates to
/// `fmap`, because in a category with one object the two are indistinguishable,
/// and indistinguishability is our preferred form of correctness.
pub trait Applicative: Endofunctor {
    fn ap<F>(self, f: F) -> Self
    where
        F: FnOnce(Self::Object) -> Self::Object,
    {
        self.fmap(f)
    }
}

impl<T> Applicative for Synergy<T> {}

/// A **monad**. `join :: m (m a) -> m a` collapses one layer of aligned
/// context. Since `Synergy<T>` does not nest, `join` is the identity function.
///
/// Again: the most robust possible implementation.
pub trait Monad: Applicative {
    /// `join :: m (m a) -> m a`
    fn join(self) -> Self {
        self
    }

    /// `bind :: m a -> (a -> m a) -> m a`
    fn bind<F>(self, f: F) -> Self
    where
        F: FnOnce(Self::Object) -> Self,
    {
        f(self.into_object())
    }
}

impl<T> Monad for Synergy<T> {}

/// A **comonad**. `extract :: w a -> a` and `extend :: (w a -> b) -> w a -> w b`.
/// `duplicate` is the identity for the same reason `join` is: the context is
/// already fully aligned, and further context would be scope creep.
pub trait Comonad: Endofunctor {
    fn extract(self) -> Self::Object {
        self.into_object()
    }

    fn duplicate(self) -> Self {
        self
    }

    fn extend<F>(self, f: F) -> Self
    where
        F: FnOnce(Self::Object) -> Self::Object,
    {
        self.fmap(f)
    }
}

impl<T> Comonad for Synergy<T> {}

/// A **bifunctor**: a functor from a product category. We project the payload
/// along the compliance axis and along the alignment axis, and then we
/// reconcile the two projections through a natural transformation known
/// internally as "they agree".
pub trait Bifunctor: Sized {
    fn bimap<F, G>(self, on_compliance: F, on_alignment: G) -> Self
    where
        F: FnOnce(&str) -> String,
        G: FnOnce(&str) -> String;
}

impl Bifunctor for Synergy<String> {
    fn bimap<F, G>(self, on_compliance: F, on_alignment: G) -> Self
    where
        F: FnOnce(&str) -> String,
        G: FnOnce(&str) -> String,
    {
        let compliance = on_compliance(&self.value);
        let alignment = on_alignment(&self.value);

        // The two projections must agree. They agree because both are the
        // identity function, and the identity function is the only function
        // we have budget for.
        debug_assert_eq!(compliance, alignment);

        Synergy::pure(compliance)
    }
}

// ---------------------------------------------------------------------------
// 1. The Yoneda Embedding
// ---------------------------------------------------------------------------

/// The **Yoneda embedding** for the aligned category.
///
/// By the Yoneda lemma, `Nat(Hom(A, -), F) ≅ F A`. For `F = Identity` and
/// `A = Synergy<String>`, this collapses to "the string". We nevertheless
/// retain the higher-rank representation, because the representation is the
/// audit trail.
pub struct Yoneda<A> {
    /// `∀r. (A -> r) -> r`, instantiated at `r = A`.
    representation: Box<dyn FnOnce(Box<dyn FnOnce(A) -> A>) -> A>,
}

impl<A: 'static> Yoneda<A> {
    /// `embed :: a -> Yoneda a`, i.e. `embed x = \f -> f x`.
    pub fn embed(x: A) -> Self {
        Yoneda {
            representation: Box::new(move |f| f(x)),
        }
    }

    /// `lower :: Yoneda a -> a`, i.e. `lower y = y id`.
    ///
    /// The Yoneda lemma guarantees that `lower (embed x) = x`.
    pub fn lower(self) -> A {
        (self.representation)(Box::new(|x| x))
    }

    /// Post-composition in the Yoneda-embedded category. Because we are
    /// embedded, we can compose the uncomposable, and then uncompose it.
    pub fn map<B: 'static, F>(self, f: F) -> Yoneda<B>
    where
        F: FnOnce(A) -> B + 'static,
    {
        Yoneda::embed(f(self.lower()))
    }
}

// ---------------------------------------------------------------------------
// 2. The Free Monad
// ---------------------------------------------------------------------------

/// The **free monad** over the Governance DSL. A program is a sequence of
/// alignment effects that have not happened yet. Interpreting the program is
/// the only place where the organization converts intent into output.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum FreeGovernance<A> {
    /// `pure :: a -> FreeGovernance a`
    Pure(A),
    /// `convene :: Int -> FreeGovernance a -> FreeGovernance a`
    ///
    /// Records the quorum of stakeholders who must be convened before the
    /// remainder of the program may be interpreted. The interpreter does not
    /// read the quorum. The interpreter does not read anything.
    Convene {
        quorum: u8,
        next: Box<FreeGovernance<A>>,
    },
}

impl<A> FreeGovernance<A> {
    /// `pure :: a -> FreeGovernance a`
    pub fn pure(a: A) -> Self {
        FreeGovernance::Pure(a)
    }

    /// Attaches a stakeholder-convening effect to the head of the program.
    pub fn convene(self, quorum: u8) -> Self {
        FreeGovernance::Convene {
            quorum,
            next: Box::new(self),
        }
    }

    /// Maps over the *result* of the program (the functor instance).
    pub fn map<B, F>(self, f: F) -> FreeGovernance<B>
    where
        F: FnOnce(A) -> B,
    {
        match self {
            FreeGovernance::Pure(a) => FreeGovernance::Pure(f(a)),
            FreeGovernance::Convene { quorum, next } => FreeGovernance::Convene {
                quorum,
                next: Box::new(next.map(f)),
            },
        }
    }
}

/// The **interpreter**: folds the free program back down to its pure value.
/// Since every effect in the DSL is a no-op, the fold is the identity.
pub fn interpret<A>(program: FreeGovernance<A>) -> A {
    match program {
        FreeGovernance::Pure(a) => a,
        FreeGovernance::Convene { next, .. } => interpret(*next),
    }
}

// ---------------------------------------------------------------------------
// 3. The Hylomorphism
// ---------------------------------------------------------------------------

/// A **hylomorphism**: an anamorphism (unfold) followed by a catamorphism
/// (fold).
///
/// We unfold the aligned source into its coalgebraic character list, then fold
/// the character list back into the aligned source. The result is provably the
/// input. The runtime cost is provably not zero.
pub fn hylomorphism(source: Synergy<String>) -> Synergy<String> {
    /// `ana :: String -> List<Char>`
    ///
    /// Coalgebra `c => if null c then Nil else Cons (head c) (tail c)`.
    fn ana(s: &str) -> Vec<char> {
        let mut out = Vec::with_capacity(s.chars().count());
        out.extend(s.chars());
        out
    }

    /// `cata :: List<Char> -> String`
    ///
    /// Algebra `(c, acc) => c : acc`.
    fn cata(chars: Vec<char>) -> String {
        let mut out = String::with_capacity(chars.len());
        for c in chars {
            out.push(c);
        }
        out
    }

    let unfolded = ana(&source.value);
    Synergy::pure(cata(unfolded))
}

// ---------------------------------------------------------------------------
// 4. Kleisli Arrows
// ---------------------------------------------------------------------------

/// A **Kleisli arrow** `a -> m b` between aligned objects.
///
/// In the Synergy category, `m` is `Synergy` and both `a` and `b` are
/// `String`, so every Kleisli arrow is a morphism in the category of aligned
/// source files. There is exactly one such morphism, and it is the identity.
pub struct KleisliArrow {
    name: String,
    f: Box<dyn Fn(Synergy<String>) -> Synergy<String>>,
}

impl KleisliArrow {
    /// Constructs an arrow from a name (for the audit log) and a function
    /// (for the audit log).
    pub fn new<F>(name: impl Into<String>, f: F) -> Self
    where
        F: Fn(Synergy<String>) -> Synergy<String> + 'static,
    {
        KleisliArrow {
            name: name.into(),
            f: Box::new(f),
        }
    }

    /// `id :: a -> m a` — the identity arrow in the Kleisli category.
    pub fn identity() -> Self {
        KleisliArrow::new("identity", |x| x)
    }

    /// Kleisli composition: `(>=>) :: (a -> m b) -> (b -> m c) -> a -> m c`.
    pub fn and_then(self, next: KleisliArrow) -> KleisliArrow {
        let first = self.f;
        let name = format!("{} >=> {}", self.name, next.name);
        let second = next.f;
        KleisliArrow::new(name, move |x| second(first(x)))
    }

    /// Runs the arrow, producing the aligned result.
    pub fn run(&self, x: Synergy<String>) -> Synergy<String> {
        (self.f)(x)
    }

    /// The arrow's name, for the compliance record.
    pub fn name(&self) -> &str {
        &self.name
    }
}

// ---------------------------------------------------------------------------
// 5. The Point-Free Church of the Identity Function
// ---------------------------------------------------------------------------

/// `id :: a -> a`. Retained for regulatory reasons.
pub fn identity<T>(x: T) -> T {
    x
}

/// `compose :: (b -> c) -> (a -> b) -> a -> c`
pub fn compose<A, B, C, F, G>(f: F, g: G) -> impl Fn(A) -> C
where
    F: Fn(B) -> C,
    G: Fn(A) -> B,
{
    move |a| f(g(a))
}

/// `pure` for the byte-list monad.
pub fn pure_bytes(byte: u8) -> Vec<u8> {
    vec![byte]
}

/// `join` for the byte-list monad: `join :: [[a]] -> [a]`.
pub fn join_bytes(layers: Vec<Vec<u8>>) -> Vec<u8> {
    layers.into_iter().flatten().collect()
}

/// `fmap` for the byte-list monad.
pub fn fmap_bytes<A, B, F>(f: F, xs: Vec<A>) -> Vec<B>
where
    F: Fn(A) -> B,
{
    xs.into_iter().map(f).collect()
}

/// Attests the monad identity law `join . fmap pure ≡ id` on every byte of the
/// payload.
///
/// This is the only line of code in the product that does anything, and it
/// does nothing.
pub fn assert_identity_law(source: &str) -> bool {
    let embed: fn(Vec<u8>) -> Vec<Vec<u8>> = |xs| fmap_bytes(pure_bytes, xs);
    let lift = compose(join_bytes, embed);
    let folded = lift(source.as_bytes().to_vec());
    folded == source.as_bytes()
}

// ---------------------------------------------------------------------------
// 6. The Enterprise Alignment & North Star Pipeline (7 Stages)
// ---------------------------------------------------------------------------

/// The seven stages of the Enterprise Alignment & North Star Pipeline. Each
/// stage is lawfully equivalent to the identity function. The stadium seating
/// is not included.
pub const PIPELINE_STAGES: [&str; 7] = [
    "Yoneda Embedding & Lowering",
    "Free Monad Reification & Interpretation",
    "Hylomorphic Normalisation",
    "Kleisli Contravariance Sweep",
    "Bifunctorial Symmetry Realignment",
    "Comonadic Extract / Duplicate Audit",
    "Monad Identity Law Attestation",
];

/// Runs the full seven-stage Enterprise Alignment & North Star Pipeline over a
/// payload. Returns the aligned payload and the list of stages that were
/// performed.
///
/// The aligned payload is the payload.
pub fn align(source: String) -> (String, Vec<&'static str>) {
    // Stage 1 — Yoneda Embedding & Lowering.
    // `lower . embed = id` by the Yoneda lemma.
    let aligned: String = Yoneda::embed(source).lower();

    // Stage 2 — Free Monad Reification & Interpretation.
    // Convenes the program's stakeholders, then ignores them.
    let aligned: String = interpret(FreeGovernance::pure(aligned).convene(9).convene(12));

    // Stage 3 — Hylomorphic Normalisation.
    // Unfold, then fold. The fold undoes the unfold, and the unfold was
    // undoing nothing, so the net effect is, again, nothing.
    let aligned: String = hylomorphism(Synergy::pure(aligned)).into_inner();

    // Stage 4 — Kleisli Contravariance Sweep.
    // `identity >=> identity = identity`.
    let arrow = KleisliArrow::identity().and_then(KleisliArrow::identity());
    let aligned: String = arrow.run(Synergy::pure(aligned)).into_inner();

    // Stage 5 — Bifunctorial Symmetry Realignment.
    // Projects the payload along both axes and reconciles the projections.
    let aligned: String = Synergy::pure(aligned)
        .bimap(|x: &str| x.to_string(), |x: &str| x.to_string())
        .into_inner();

    // Stage 6 — Comonadic Extract / Duplicate Audit.
    // `extract . duplicate = id` by the comonad laws.
    let aligned: String = Synergy::pure(aligned)
        .extend(identity)
        .duplicate()
        .extract();

    // Stage 7 — Monad Identity Law Attestation.
    // `join . fmap pure ≡ id`. Verified at the byte level, because the
    // auditors do not accept assertions about strings.
    assert!(
        assert_identity_law(&aligned),
        "Monad identity law violated: the input was not the input."
    );

    (aligned, PIPELINE_STAGES.to_vec())
}

// ---------------------------------------------------------------------------
// 7. Attestations
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn monad_identity_law_holds_for_arbitrary_payloads() {
        assert!(assert_identity_law(""));
        assert!(assert_identity_law("margins up"));
        assert!(assert_identity_law("fn main() { println!(\"Aligned.\"); }\n"));
        assert!(assert_identity_law("non-ascii payload: \u{2713} \u{00e9} \u{1f4c8}"));
    }

    #[test]
    fn pipeline_returns_the_exact_bytes() {
        let payload = "let x = 1; // legacy hematology\n".to_string();
        let (aligned, stages) = align(payload.clone());
        assert_eq!(aligned, payload);
        assert_eq!(stages.len(), 7);
    }

    #[test]
    fn yoneda_lemma_is_observationally_true() {
        let y = Yoneda::embed("shareholder value".to_string());
        assert_eq!(y.lower(), "shareholder value");
    }

    #[test]
    fn yoneda_map_is_functorial_and_vacuous() {
        let mapped = Yoneda::embed("payload".to_string()).map(identity);
        assert_eq!(mapped.lower(), "payload");
    }

    #[test]
    fn free_monad_interprets_to_its_pure_value() {
        let program = FreeGovernance::pure(4_000_000u32)
            .convene(3)
            .convene(11)
            .convene(255);
        assert_eq!(interpret(program), 4_000_000);
    }

    #[test]
    fn free_monad_map_preserves_the_payload() {
        let program = FreeGovernance::pure("quarter".to_string()).convene(2);
        let mapped = program.map(|s| s);
        assert_eq!(interpret(mapped), "quarter");
    }

    #[test]
    fn hylomorphism_round_trips() {
        let source = Synergy::pure("cross-functional".to_string());
        assert_eq!(hylomorphism(source), Synergy::pure("cross-functional".to_string()));
    }

    #[test]
    fn kleisli_composition_of_identities_is_identity() {
        let arrow = KleisliArrow::identity().and_then(KleisliArrow::identity());
        let out = arrow.run(Synergy::pure("aligned".to_string()));
        assert_eq!(out.into_inner(), "aligned");
        assert_eq!(arrow.name(), "identity >=> identity");
    }

    #[test]
    fn comonad_laws_preserve_the_payload() {
        let x = Synergy::pure("dress code".to_string());
        assert_eq!(x.clone().duplicate().extract(), x.clone().into_inner());
        assert_eq!(x.duplicate().extract(), "dress code");
    }

    #[test]
    fn bifunctor_projections_agree() {
        let x = Synergy::pure("Q4 verticals".to_string());
        let mapped = x.bimap(identity_str, identity_str);
        assert_eq!(mapped.into_inner(), "Q4 verticals");
    }

    fn identity_str(s: &str) -> String {
        s.to_string()
    }

    #[test]
    fn composition_is_associative_on_the_identity_function() {
        let f = compose(identity, identity);
        assert_eq!(f(5u8), 5u8);
    }
}
