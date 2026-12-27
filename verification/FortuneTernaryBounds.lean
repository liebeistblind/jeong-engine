-- Private finite independent oracle. Per-slice states 0=false, 1=unknown,
-- 2=observed. Actual binary completions are enumerated; no interval mask
-- intersection or upper-bound formula is used to compute extrema.
def allowed (s : Nat) : List Bool := if s == 0 then [false] else if s == 2 then [true] else [false,true]
def jointOptions (a b : Nat) (coherent : Bool) : List Bool :=
 ((allowed a).flatMap fun pa => (allowed b).filterMap fun pb =>
   if (!coherent && pa && pb) then none else some (pa && pb)).eraseDups
def series (xs : List (List Bool)) : List (List Bool) :=
 match xs with
 | [] => [[]]
 | x::rest => x.flatMap fun v => (series rest).map (v :: ·)
def measuredDuration (xs : List Bool) : Nat × Nat :=
 let (_,total,longest) := ([1,2,3].zip xs).foldl (fun (st : Nat × Nat × Nat) (v : Nat × Bool) =>
   if v.2 then let n := st.1 + v.1; (n,st.2.1 + v.1,max st.2.2 n) else (0,st.2.1,st.2.2)) (0,0,0)
 (total,longest)
def range (a b : List Nat) (coherent : Bool) : Option (Nat × Nat × Nat × Nat) :=
 let paths := (a.zip b).map fun x => jointOptions x.1 x.2 coherent
 let values := (series paths).map measuredDuration
 if values.isEmpty then none else
 some ((values.map Prod.fst).foldl min 6,(values.map Prod.fst).foldl max 0,
       (values.map Prod.snd).foldl min 6,(values.map Prod.snd).foldl max 0)
example : range [2,1,2] [2,0,2] true = some (4,4,3,3) := by decide
example : range [2,1,2] [0,1,0] false = some (0,0,0,0) := by decide
example : range [2,0,0] [2,0,0] false = none := by decide
def main : IO Unit := do
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    for d in [:3] do
     for e in [:3] do
      for f in [:3] do
       for g in [false,true] do
        match range [a,b,c] [d,e,f] g with
        | none => IO.println s!"{a} {b} {c} {d} {e} {f} {if g then 1 else 0} -1 -1 -1 -1"
        | some (lo,hi,lrun,hrun) => IO.println s!"{a} {b} {c} {d} {e} {f} {if g then 1 else 0} {lo} {hi} {lrun} {hrun}"
