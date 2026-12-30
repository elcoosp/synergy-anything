//! # Category Theory Kernel: Enterprise Alignment Primitives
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
/// a monad, a comonad, and (for all accounting purposes) a bifunctor.
///
/// It has one object and one morphism, which is the most governable possible
/// category: nothing can go wrong, and nothing can go right.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Synergy<T> {
    value: T,
}

impl<T> Synergy<T> {
    /// `pure :: a -> m a`: inserts a value into the aligned category.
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

