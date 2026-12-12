# SOLID – overview

## Flowchart – ek nazar mein

```mermaid
flowchart TD
  S["S: one reason to change"] --> O["O: extend, don't edit"]
  O --> L["L: child works as parent"]
  L --> I["I: small interfaces"]
  I --> D["D: depend on interfaces"]
```


<p class="lead">Lecture 6 · TypeScript examples · Hinglish notes</p>

SOLID **LLD (Low-Level Design) ki foundation** hai. Interview mein jab tum Parking Lot ya Splitwise design karti ho, interviewer yahi dekhta hai ki tumhari classes SOLID follow karti hain ya nahi.

Is section mein har principle ke liye: simple meaning, real-life example, **flowchart**, bad code vs good code (TypeScript), Node.js scenario, interview questions. End mein ek "Which principle is broken?" flowchart aur quiz.

<div class="cards">
<div class="card"><b>S</b>Single Responsibility<br><span>Ek class, ek kaam</span></div>
<div class="card"><b>O</b>Open / Closed<br><span>Naya jodo, purana mat chhedo</span></div>
<div class="card"><b>L</b>Liskov Substitution<br><span>Child, parent ki jagah chale</span></div>
<div class="card"><b>I</b>Interface Segregation<br><span>Chhote, focused interfaces</span></div>
<div class="card"><b>D</b>Dependency Inversion<br><span>Interface par depend karo</span></div>
</div>

## SOLID kyun chahiye?

Socho ek ghar jahan saari wiring ek hi switch board se judi hai. Ek bulb badalna ho toh poore ghar ki light kaatni padti hai. Bura design bhi aisa hi hai: **ek chhota change, das jagah toot-phoot.**

SOLID ke 5 rules code ko aisa banate hain ki:

- Naya feature jodna **easy** ho
- Ek change se doosri cheezein **na tootein**
- Code **test** karna aasan ho
- Team ke log bina dar ke code badal sakein

> **Yaad rakho:** SOLID rules hain, kanoon nahi. Chhote scripts par zabardasti lagaoge toh code bina wajah complex ho jaayega. Bade, badalte hue projects mein ye sabse zyada kaam aate hain.


## Silly doubts (koi sawaal chhota nahi hota)

::: details SOLID kisne banaya?
Robert C. Martin (Uncle Bob) ne principles diye; 'SOLID' naam Michael Feathers ne diya.
:::

::: details Kya SOLID sirf OOP ke liye hai?
Mostly classes ke context mein bolte hain, par ideas (ek kaam, interfaces par depend) functions aur React components par bhi lagte hain.
:::

::: details Interview mein SOLID ka naam lena zaroori hai?
Haan, design karte waqt bolo: 'Fee calculation ko strategy banaya taaki Open/Closed follow ho.' Isse senior-level thinking dikhti hai.
:::
