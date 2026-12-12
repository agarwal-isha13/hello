# What to say at each step

Interview mein **soch ko bolna** utna hi important hai jitna code. Ye lines practise karo.

## Opening

> "Before designing, let me clarify the scope." / "Design shuru karne se pehle main scope clear kar leti hoon."

## Clarifying questions – template

| Category | Example questions (Parking Lot) |
|---|---|
| Users / actors | Kaun use karega – driver, attendant, admin? |
| Core actions | Park, unpark, pay – aur kuch? Reservation? |
| Variants | Vehicle types? Spot sizes? Multiple floors / entry gates? |
| Rules | Pricing kaise? Hourly? Bike car ke spot mein park ho sakti hai? |
| Scale / concurrency | Ek time par kai gates se entry? |
| Out of scope | Payment gateway, UI, DB – skip? |

## While modelling

> "Vehicle ek abstract class hogi, Car aur Bike extend karenge – ye genuine IS-A hai."
> "Fee calculation ko FeeStrategy interface banaya hai – kal weekend pricing aaye toh sirf nayi class."
> "ParkingLot Floors ko own karta hai – composition."

## While coding

> "Main pehle core flow likh rahi hoon – park aur unpark. Validation aur edge cases baad mein add karungi."
> "Yahan simplicity ke liye in-memory Map use kar rahi hoon; production mein ye repository + DB hoga."

## Trade-offs (senior signal)

> "Singleton use kar sakte the, par maine DI rakha taaki testing aasaan ho."
> "Spot search abhi O(n) hai; floors bahut hon toh har type ke liye free-spot queue rakh sakte hain."
> "Concurrency: do gates same spot assign na karein – spot claim atomic hona chahiye (lock ya DB constraint)."

## Jab atak jao

> "Let me think about this for a moment." – 20 second chup rehna theek hai.
> "Ek simple approach se shuru karti hoon, phir improve karenge."

## Closing

> "Summary: core entities ye hain, extension points ye (strategies), aur agar time hota toh main ye add karti: …"

## Silly doubts (koi sawaal chhota nahi hota)

::: details Hinglish mein bol sakte hain interview mein?
Indian companies mein aksar chalta hai, par technical terms English mein rakho. Remote/global interview mein English.
:::

::: details Galat bol diya toh?
Turant sudhaaro: 'Actually, let me correct that…' – ye accha signal hai.
:::
