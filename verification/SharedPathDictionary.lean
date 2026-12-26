-- Private research: renumbering exact path identities with an injective
-- dictionary does not alter any mask of any candidate chart.
def maskAt (k : Nat) : List (Nat × Nat) → Nat
 | [] => 0
 | (i,m)::xs => if k = i then m else maskAt k xs
def encode (f : Nat → Nat) (rows : List (Nat × Nat)) : List (Nat × Nat) :=
 rows.map (fun (k,m) => (f k,m))
theorem sameMask (f : Nat → Nat) (inj : Function.Injective f) (k : Nat) (rows : List (Nat × Nat)) :
 maskAt (f k) (encode f rows) = maskAt k rows := by
 induction rows with
 | nil => rfl
 | cons x xs ih =>
  rcases x with ⟨i,m⟩
  by_cases h : k = i
  · subst i; simp [encode,maskAt]
  · have hd : f k ≠ f i := fun eq => h (inj eq)
    simp [encode,maskAt,h,hd] at ih ⊢
    exact ih
def conjunction (initial : Nat) : List Nat → Nat
 | [] => initial
 | m::ms => conjunction (initial &&& m) ms
def query (initial : Nat) (keys : List Nat) (rows : List (Nat × Nat)) :=
 conjunction initial (keys.map (fun k => maskAt k rows))
theorem querySame (f : Nat → Nat) (inj : Function.Injective f) (initial : Nat) (keys : List Nat) (rows : List (Nat × Nat)) :
 query initial (keys.map f) (encode f rows) = query initial keys rows := by
 unfold query
 simp only [List.map_map,Function.comp_def,sameMask f inj]
-- Map each independent chart, not a union of charts. Thus exact conjunction
-- mask equality is preserved chart by chart, including missing-path zero.
theorem candidateQueriesSame (f : Nat → Nat) (inj : Function.Injective f) (initial : Nat) (keys : List Nat) (cases : List (List (Nat × Nat))) :
 (cases.map (encode f)).map (query initial (keys.map f)) = cases.map (query initial keys) := by
 simp only [List.map_map,Function.comp_def,querySame f inj]
-- An adjacent swap of distinct keys cannot change lookup, hence reordering
-- a sparse roster by such swaps is lossless.
theorem swapDistinctKeys (a b : Nat × Nat) (rest : List (Nat × Nat)) (k : Nat) (h : a.1 ≠ b.1) :
 maskAt k (a::b::rest) = maskAt k (b::a::rest) := by
 rcases a with ⟨ka,ma⟩
 rcases b with ⟨kb,mb⟩
 change ka ≠ kb at h
 by_cases ha : k = ka
 · subst ka; simp [maskAt,h]
 · by_cases hb : k = kb
   · subst kb; simp [maskAt,ha]
   · simp [maskAt,ha,hb]

def main : IO Unit := do
 let f := fun k : Nat => k * 7 + 3
 for a in [:8] do
  for b in [:8] do
   for c in [:8] do
    let cases : List (List (Nat × Nat)) := [[(0,a),(2,b)],[(1,b),(2,c)]]
    let keys := [0,2]
    IO.println s!"{a} {b} {c} {cases.map (query 7 keys)} {(cases.map (encode f)).map (query 7 (keys.map f))}"
