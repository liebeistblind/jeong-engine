import Std
namespace StableDaeunMinuteEdges
-- Integer-scaled elapsed-age coordinate. Same checked term, direction and
-- birth-calendar interval. This does not assert real-world prediction or
-- IEEE floating-point equivalence; the engine tests independently check it.
def forward (obs term birth : Int) : Int :=
  259200000 * (obs - birth) - 31556952000 * (term - birth)
def reverse (obs term birth : Int) : Int :=
  259200000 * (obs - birth) - 31556952000 * (birth - term)
theorem forward_strict (o t a b : Int) (h : a < b) : forward o t a < forward o t b := by
  unfold forward; omega
theorem reverse_strict (o t a b : Int) (h : a < b) : reverse o t b < reverse o t a := by
  unfold reverse; omega
theorem forward_between (o t a x b floor ceiling : Int)
    (ha : a ≤ x) (hb : x ≤ b) (hf : floor ≤ forward o t a) (hc : forward o t b < ceiling) :
    floor ≤ forward o t x ∧ forward o t x < ceiling := by
  unfold forward at *; omega
theorem reverse_between (o t a x b floor ceiling : Int)
    (ha : a ≤ x) (hb : x ≤ b) (hf : floor ≤ reverse o t b) (hc : reverse o t a < ceiling) :
    floor ≤ reverse o t x ∧ reverse o t x < ceiling := by
  unfold reverse at *; omega
theorem half_open_partition (a c b : Int) (ha : a ≤ c) (hb : c ≤ b) :
    0 ≤ c - a ∧ 0 ≤ b - c ∧ (c - a) + (b - c) = b - a := by omega
theorem integer_boundary_no_double_count (a c b x : Int)
    (hx : a ≤ x ∧ x < b) :
    (a ≤ x ∧ x < c) ∨ (c ≤ x ∧ x < b) := by omega
theorem disjoint_boundary (a c b x : Int) :
    ¬ ((a ≤ x ∧ x < c) ∧ (c ≤ x ∧ x < b)) := by omega
end StableDaeunMinuteEdges
