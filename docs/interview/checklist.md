# LLD interview checklist

Print karke rakho. ✅ har point par.

## Before coding

- [ ] Functional requirements likhe (3–6 bullets)
- [ ] Out-of-scope bola
- [ ] Actors identify kiye
- [ ] Entities (nouns) aur actions (verbs) list kiye
- [ ] Class diagram: relationships + multiplicity
- [ ] Badalne wali cheezein interface ke peeche (pricing, payment, notification, algorithm)
- [ ] States/enums identify kiye (status fields)

## While coding

- [ ] Enums/types pehle
- [ ] Fields `private`, behaviour methods public (encapsulation)
- [ ] Constructor injection (DIP)
- [ ] Har class ka ek kaam (SRP)
- [ ] Koi God class (`Manager` sab kuch) nahi
- [ ] Invalid input/transition par clear error
- [ ] Ek chhota demo / main flow

## After coding

- [ ] 2 edge cases bole (full, duplicate, invalid state)
- [ ] Concurrency ka point bola (double booking, lock)
- [ ] Ek extension dikhaya (naya strategy/type)
- [ ] Patterns ka naam liya jahan use hua
- [ ] Complexity (search O(n)?) aur improvement bola
