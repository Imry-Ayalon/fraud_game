# **Adversarial Simulation in Cybersecurity Pedagogy: A Framework for Gamified Fraud Defense Education**

## **Executive Summary**

The rapid evolution of financial crime, driven by the digitization of global commerce, necessitates a paradigm shift in cybersecurity education. Traditional instructional methodologies—often characterized by passive consumption of "internet safety" rules—fail to engage high-aptitude learners who thrive on systemic complexity and problem-solving. This report outlines the architectural and pedagogical design for *Red Team: Financial Defense*, an interactive simulation game tailored for gifted students aged 10-12. By placing the learner in the role of an adversarial tester (Red Teamer), the simulation demystifies the opaque mechanisms of digital fraud, transforming abstract concepts into tangible, navigable systems.

The proposed framework creates a safe, controlled "sandbox" where students simulate the full lifecycle of financial fraud: Reconnaissance, Testing, Evasion, and Laundering. Central to this design is a high-fidelity "Risk/Heat Meter," a dynamic algorithmic antagonist that mirrors real-world fraud detection engines (e.g., device fingerprinting, velocity checks, and behavioral biometrics). The game enforces a high-stakes economic model where detection results in the catastrophic loss of invested assets, simulating the volatility and inherent fragility of criminal enterprise. This report synthesizes cutting-edge threat intelligence, dark web economics, and behavioral psychology to deliver an exhaustive blueprint for a game that is not only engaging but pedagogically rigorous, fostering a generation of digital natives capable of understanding—and defending—the modern financial ecosystem.

## ---

**1\. Pedagogical Foundations and Cognitive Suitability**

### **1.1 The Shift from Passive to Adversarial Learning**

Cybersecurity education for pre-adolescents has historically focused on defensive compliance: constructing strong passwords, avoiding suspicious links, and reporting bullying. While foundational, this approach creates a "Black Box" understanding of technology, where systems are opaque entities that must be obeyed rather than understood. For gifted learners, who typically exhibit advanced pattern recognition and a drive for systemic mastery, this passive model is insufficient. Research indicates that gamification—specifically "structural gamification" where game mechanics scaffold learning objectives—significantly enhances motivation and retention in cybersecurity curricula.1

The "Red Team" approach—simulating the attacker—leverages the psychological appeal of the "heist" genre to facilitate "Grey Box" learning. In a Grey Box simulation, the student explores the internal logic of a system by probing its defenses. By attempting to bypass a firewall, the student learns exactly *how* the firewall functions. This inversion of the traditional learning model transforms the curriculum from a list of rules into a series of engineering challenges. The literature supports this, showing that interactive, scenario-based learning (like the *Spoofy* game in Finland) effectively instills complex security concepts by embedding them in narrative contexts.4

### **1.2 Cognitive Alignment with Gifted Demographic**

Gifted students aged 10-12 are at a developmental stage where they begin to grapple with abstract ethical dilemmas and complex causal chains. They require educational tools that offer "high ceilings" for complexity. The proposed game logic, involving a multi-stage recursive loop of investment and risk, aligns with these cognitive needs.

* **Systems Thinking:** The game requires students to balance multiple variables (IP reputation, time zones, device hashes) simultaneously, fostering systems thinking over linear processing.  
* **Risk Assessment:** The "Heat Meter" forces continuous probabilistic reasoning. Students must constantly calculate the Expected Value (![][image1]) of an action against the Probability of Detection (![][image2]).  
* **Resilience:** The "High Stakes" mechanic (loss of all assets upon capture) teaches resilience. Failure is not arbitrary; it is the mathematical result of a flawed strategy, encouraging iterative experimentation and hypothesis testing.1

### **1.3 Ethical Framework: The White Hat Paradigm**

A critical design requirement is the strict delineation between educational simulation and criminal instruction. The narrative wrapper must explicitly position the player as a "White Hat" or ethical hacker—a professional hired to test systems with authorization.6 The game distinguishes itself from "Black Hat" activity (unauthorized malice) through its reward structure and narrative context.

* **Narrative Context:** Players act as consultants for the "Global Cyber Defense Alliance," testing banks to patch holes before criminals exploit them.  
* **Terminology:** The interface uses professional nomenclature (e.g., "Penetration Test" instead of "Attack," "Asset Extraction" instead of "Theft").  
* **Consequence Simulation:** By simulating the stress, paranoia, and financial ruin associated with the "Busted" state, the game effectively de-glamorizes cybercrime.8

## ---

**2\. Game Architecture: The Recursive Fraud Lifecycle**

The core gameplay loop is designed to mirror the "Kill Chain" of modern financial fraud, specifically focusing on Account Takeover (ATO) and card-not-present (CNP) fraud.9 This is not a linear path but a recursive cycle: assets gained in the final phase (Laundering) are reinvested into the first phase (Reconnaissance) to tackle harder targets.

### **2.1 The Economic Engine: Investment and ROI**

The game is fundamentally an economic simulation. The player starts with limited "Seed Capital" (simulating a grant or contract advance). Every action has a cost, not just in currency but in "Exposure" (Heat).

**The Four-Phase Loop:**

1. **Reconnaissance (Input):** The acquisition of raw intelligence and credentials. Success depends on the quality of data purchased or harvested.  
2. **Testing (Validation):** The verification of raw data to identify usable assets. The primary antagonist here is the Velocity Limit.  
3. **Evasion (Process):** The configuration of the attack environment to mimic legitimate users. The antagonist is the Device Fingerprint.  
4. **Laundering (Output):** The conversion of digital access into liquid currency. The antagonist is the Transaction Risk Model.

### **2.2 The Progression Curve**

As the player reinvests illicit proceeds, the "Target Difficulty" scales.

* **Level 1 (The Script Kiddie):** Targets are unprotected legacy systems. Tools are cheap and noisy.  
* **Level 2 (The Intermediate):** Targets have basic velocity checks. Players need residential proxies.  
* **Level 3 (The APT \- Advanced Persistent Threat):** Targets employ behavioral biometrics and AI-driven fraud scoring. Players need "Clean" environments and bespoke tools.

This progression ensures that the student cannot rely on a single dominant strategy; they must constantly upgrade their understanding of the defense mechanisms to succeed.10

## ---

**3\. Phase I: Reconnaissance and Intelligence Gathering**

The first phase of the loop focuses on the supply chain of cybercrime. In the real world, sophisticated actors rarely steal data themselves; they buy it from specialized vendors on dark web marketplaces. The game simulates this economy to teach the value of data privacy and the concept of "Data Hygiene".12

### **3.1 The Dark Web Marketplace Simulator**

The player accesses a simulated marketplace to purchase the raw materials for their operation. The pricing and categorization of these items are based on actual 2025 dark web pricing indices, providing a realistic view of how personal data is commodified.12

#### **3.1.1 Inventory Dynamics and Risk Profiles**

The game introduces a "Quality vs. Risk" mechanic. Cheap data is widely available but highly dangerous to use because it is "stale" (already flagged by defenders). Expensive data is "fresh" and carries lower inherent risk.

| Asset Class | Game Item Name | Real-World Equivalent | Cost (Credits) | Risk Profile (Heat) | Pedagogical Insight |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Commodity** | "Dump List" | Public Breach Data | 10 | **Critical (+90%)** | Public dumps are ingested by threat intel feeds. Using them triggers instant blocks. |
| **Identity** | "Fullz Packet" | Name \+ SSN \+ DOB 12 | 50 | **High (+40%)** | Requires extensive social engineering to monetize; high chance of identity verification challenge. |
| **Financial** | "CC w/ CVV" | Credit Card Details 13 | 30 | **Medium (+25%)** | Standard fraud fodder. Heavily monitored by velocity algorithms. |
| **Access** | "Stealer Logs" | Session Cookies 14 | 200 | **Low (+10%)** | Bypasses 2FA by mimicking a trusted session. The most dangerous and valuable asset. |

### **3.2 The Phishing Simulation: Designing the Lure**

Alternatively, players can choose to "harvest" their own data to save money. This initiates a Phishing Construction mini-game. Instead of just identifying phishing emails (a common and often boring task in standard training), the player *builds* one to test a company's spam filters.2

**Mechanic:**

The player constructs an email by selecting components:

* **Sender Address:** support@bank.com (Blocked: SPF/DKIM Fail) vs. alert@secure-bank-update.com (Allowed but Suspicious).  
* **Subject Line:** "URGENT: ACCOUNT HACKED" (High Spam Score) vs. "Monthly Statement Available" (Low Spam Score).  
* **Payload:** .exe attachment (Blocked: Malware) vs. Link to Credential Harvest Site.

**Outcome:** The game simulates the "Spam Filter Score." If the score is too high, the email is quarantined, and the player gains zero data while generating Heat. This teaches the student the technical indicators that filters look for (urgency, domain reputation, file types) by forcing them to navigate those constraints.16

### **3.3 Insight: The Digital Footprint**

This phase reinforces the concept of the **Digital Footprint**.18 Every action in the marketplace—searching, buying, downloading—leaves a log. In the game, purchasing "Stale" data represents interacting with a compromised node. The student learns that in the digital realm, you are judged not just by who you are, but by who you transact with.

## ---

**4\. Phase II: Testing, Validation, and the Velocity Trap**

Once raw credentials are acquired, they must be validated. In the real world, fraudsters use automated scripts to test millions of logins (Credential Stuffing) or verify card validity (Card Testing).9 This phase introduces the primary antagonist of high-volume fraud: **Velocity Limits**.

### **4.1 The Mechanics of Velocity**

The game visualizes the "Velocity Check" as a dynamic barrier. The player has a batch of 100 potential accounts, but only 5 are valid. The goal is to find the 5 valid ones without triggering the alarm.20

**The "Leaky Bucket" Algorithm:**

The game interface displays a "Traffic Bucket."

* **Fill Rate:** Each login attempt adds "water" to the bucket.  
* **Drain Rate:** The bucket drains at a set speed (e.g., 1 request per second).  
* **Overflow:** If the bucket overflows, the IP address is banned, the Heat Meter maximizes, and the round is lost.

This creates a tension between *Time* and *Safety*.

* **Brute Force Strategy:** Run the script at max speed. *Result:* Bucket overflows immediately. Detection is 100%.  
* **Low-and-Slow Strategy:** Run the script at 1 check per 10 seconds. *Result:* Bucket remains empty. Detection is 0%. *Constraint:* The "Session Timer" (representing the lifespan of the stolen session) is ticking down. If the player is too slow, the data expires.22

### **4.2 Card Testing and the "Auth" Signal**

A specific sub-game involves "Card Testing." The player must verify if a purchased credit card is active.

* **The Test:** Attempt a $1.00 donation to a charity site (a common real-world tactic).23  
* **The Trap:** Banks monitor for small, rapid transactions followed by large ones.  
* **Game Rule:** The "Soft Decline." If a card is declined, it generates a "Warning Flag" (+20 Heat). Three consecutive declines trigger a "Hard Block" (Account Lockout). The player must learn to abandon a batch of cards after two failures rather than stubbornly pushing for a success—a lesson in **Risk Management** (the Sunk Cost Fallacy).

### **4.3 Behavioral Biometrics: The Human Factor**

Advanced levels introduce **Behavioral Biometrics** as a defense layer. This analyzes *how* the user interacts with the input fields, not just the data entered.24

**Mini-Game: The Human Emulator**

When the player manually enters credentials (to bypass velocity checks), the game tracks their mouse movements and typing cadence.

* **Bot Behavior:** Perfectly straight mouse lines, instantaneous typing (0ms latency between keys). *Result:* Flagged as a bot. Heat Meter rises.  
* **Human Behavior:** Curved mouse paths, variable typing speed (Keystroke Dynamics). *Result:* Passed as human.  
* **Insight:** This teaches students that modern security is "continuous authentication." It's not just about getting in the door; it's about walking like a resident once you're inside.26

## ---

**5\. Phase III: Evasion and Digital Identity Masquerade**

The Evasion phase is the technical core of the simulation. Here, the player must configure their "Virtual Environment" to match the stolen credentials. This introduces the concept of **Device Fingerprinting** and **Proxy Economics**.

### **5.1 The Composite Identity: Device Fingerprinting**

The game presents the "Device Configuration" dashboard. The Anti-Fraud System does not just look at the password; it looks at the device.28 The player must match the "Fingerprint" of their attack tool to the "Profile" of the victim.

**Key Fingerprint Parameters:**

| Parameter | Description | In-Game Mechanic | Consequence of Mismatch |
| :---- | :---- | :---- | :---- |
| **IP Geolocation** | Physical location of the connection. | Map Interface: Select Proxy Node. | If Bill Addr \= London & IP \= New York → **\+50 Heat**.29 |
| **User Agent** | Browser ID string (OS, Version). | Dropdown: Select "Chrome/Win10" or "Safari/iOS". | If UA says "iPhone" but behavior is "Mouse" → **\+30 Heat**.30 |
| **Canvas Hash** | Graphic rendering signature. | Upgrade: "GPU Spoofer" Tool. | Consistent mismatch identifies the same attacker across different accounts.31 |
| **Time Zone** | System clock setting. | Toggle: "Sync to IP." | If IP \= Tokyo & Clock \= GMT → **\+20 Heat**.32 |

### **5.2 The Proxy Economy: Residential vs. Datacenter**

A critical strategic decision is the choice of **Proxy Infrastructure**. This teaches the economics of network reputation.33

* **Datacenter Proxies (The Cheap Option):**  
  * *Source:* AWS, Azure, DigitalOcean.  
  * *Cost:* $10/month (Game Credits).  
  * *Detection:* **High.** Most retail sites block these IP ranges automatically because real humans don't shop from cloud servers.  
  * *Effect:* Heat Meter starts at 40%. Suitable only for low-security targets.  
* **Residential Proxies (The Expensive Option):**  
  * *Source:* Compromised home devices or P2P networks.  
  * *Cost:* $200/month (Game Credits).  
  * *Detection:* **Low.** These IPs belong to Comcast, Verizon, BT. They look like legitimate traffic.  
  * *Effect:* Heat Meter starts at 0%. Required for high-level targets.

**The "Burn" Rate:** Residential proxies are unstable. In the game, a residential proxy might "die" (go offline) mid-operation, forcing the player to switch IPs. If they switch too rapidly, they trigger a "Geo-Hopping" alert (e.g., moving from Texas to Germany in 1 second).35

### **5.3 Browser Integrity and "Spoofing"**

The game introduces tools like "Anti-Detect Browsers" (simulating real tools like Multilogin or GoLogin).

* **Cookie Import:** The player can pay extra for "Cookies" along with credentials.  
* **Mechanic:** Importing cookies allows the player to bypass the login screen entirely (Session Hijacking).14 This is the most powerful evasion technique in the game, drastically lowering the Heat generated during the Testing Phase.  
* **Risk:** Cookies have a short "Time to Live" (TTL). If the player waits too long to use them, they expire, and the investment is lost.

## ---

**6\. Phase IV: Laundering, Liquidation, and Asset Conversion**

The final phase transforms the unauthorized access into "Game Score" (Money). This mirrors the **Placement, Layering, and Integration** stages of money laundering.36 The game uses "Gift Cards" and "Game Keys" as the primary currency, aligning with the interests of the 10-12 age group while accurately reflecting current fraud trends.37

### **6.1 The Gift Card Liquidation**

Gift cards are the preferred vehicle for cashing out due to their near-cash liquidity and irreversibility.38

* **The Checkout:** The player attempts to buy a $500 Gift Card using the compromised account.  
* **The Final Boss:** This moment triggers the most aggressive check by the Anti-Fraud System. It aggregates all previous risk signals:  
  ![][image3]  
* **Outcome:**  
  * *Pass:* Transaction Approved. Player receives the code.  
  * *Fail:* "Order Cancelled." Account Locked. Player loses the setup investment.  
  * *Trap:* "Manual Review." The order goes to "Pending." The player must decide: Wait (and risk the owner noticing) or Cancel (and lose the potential payout).

### **6.2 Refund Fraud and Social Engineering**

An alternative cash-out method is **Refund Fraud** (e.g., FTID \- Fake Tracking ID).

* **Mechanic:** The player buys a physical item and then claims "Did Not Arrive" or "Empty Box".40  
* **Mini-Game:** A dialogue tree where the player must "Social Engineer" the support agent.  
* **Variables:** Tone (Angry vs. Polite), Account Age (New vs. Aged), Claim History.  
* **Risk:** If the account has too many previous refunds, the claim is denied, and the account is flagged ("Policy Abuse"). This teaches that companies track *lifetime value* and *return history*.42

### **6.3 Layering: The Grey Market and Tumblers**

Once the player has the digital good (Gift Card or Game Key), they must "wash" it.

* **Grey Market Sale:** The player sells the Game Key on a simulated marketplace (like G2A or Kinguin).43  
* **The "Haircut":** The player does not get face value. A $60 game key sells for $40. A $100 gift card sells for $70.12 This demonstrates the **inefficiency of crime**—the friction of laundering eats into profits.  
* **Crypto Tumbling:** For higher-level play, the player converts funds to Crypto and uses a "Mixer" or "Tumbler" to obscure the trail.45  
  * *Visual Puzzle:* The player must route their transaction through multiple nodes to dilute the "Taint Analysis" score.  
  * *Fee:* The mixer charges 3-5%.  
  * *Lesson:* Anonymity costs money.

## ---

**7\. The Algorithmic Antagonist: Designing the Risk/Heat Meter**

The "Risk/Heat Meter" is the game's central feedback loop. It is not a random number generator; it is a deterministic calculation based on the player's adherence to the "rules" of the defense.

### **7.1 The Mathematical Model of Detection**

The game's engine calculates risk using a weighted sum model, similar to industry-standard fraud scoring (e.g., Sift, Kount, Riskified).10

**The Scoring Equation:**

**![][image4]**  
Where:

* ![][image5]: The current Risk Score (0-100).  
* ![][image6]: **Velocity Score** (Frequency of actions in time ![][image7]).  
* ![][image8]: **Geolocation Score** (Distance from expected location).  
* ![][image9]: **Device Score** (Fingerprint consistency).  
* ![][image10]: **Behavior Score** (Mouse/Keyboard anomalies).  
* ![][image11]: **Global Heat** (Persistent reputation damage).  
* ![][image12]: **Weights** assigned to each factor (e.g., Velocity might be weighted higher in a "Brute Force" level).

### **7.2 Variable Weighting and Context**

The weights change based on the "Security Level" of the target.

* **Low Security Site:** Cares mostly about Velocity (![][image13]). Doesn't check Device Fingerprint.  
* **High Security Bank:** Cares heavily about Device (![][image14]) and Behavior (![][image15]).  
* **Insight:** Players must adapt their strategy. A "loud" tool that works on a gaming forum will get them instantly banned on a banking portal.

### **7.3 Decay and Persistence**

* **Decay:** The Heat Meter cools down over time. If a player waits 10 minutes between attempts, ![][image6] drops to zero. This simulates the "leaky bucket" clearing.  
* **Persistence (![][image11]):** If a player gets "Caught" (Risk \> 100), they gain permanent Global Heat. This raises the *baseline* risk for all future rounds, simulating law enforcement interest or shared blacklists between banks.16

## ---

**8\. High-Stakes Economics: The Loss Mechanic**

The request specifies a "High Stakes" mechanic where getting caught results in the loss of all investment. This is critical for teaching the **Sunk Cost Fallacy** and Risk Management.

### **8.1 The "Sunk Cost" Trap**

In a typical round, the player might spend:

* $50 on Data.  
* $30 on a Proxy.  
* $20 on Tools.  
* **Total Investment:** $100.

**Scenario:**

The player is at the "Cash Out" phase. The Heat Meter is at 85% (Critical Warning).

* **Option A:** Abort. Lose the $100 investment, but survive to play the next round with remaining bankroll.  
* **Option B:** Push the Button.  
  * *Success:* Win $500 (Profit $400).  
  * *Failure:* Heat hits 100%. Account Seized. **Bankroll Penalty:** The player loses not just the $100 investment, but also a fine from their total savings (simulating legal costs/asset seizure).

### **8.2 The "Raid" Mechanic**

To truly raise the stakes, the game includes a "Raid" probability.

* If ![][image11] (Global Heat) exceeds a threshold, there is a rolling % chance after every round of a "Dawn Raid."  
* **Effect:** Total Game Over. The player's entire progress is wiped.  
* **Mitigation:** The player can spend money to "Clean Tracks" (lower Global Heat), further reducing their profit margins.  
* **Lesson:** The longer a criminal operation runs, the higher the probability of total collapse. The math inevitably turns against the attacker.50

## ---

**9\. Implementation and Curriculum Integration**

### **9.1 Technical Implementation of the Simulation**

The game logic utilizes a state machine for each phase.

* **State:** Idle \-\> Recon \-\> Testing \-\> Evasion \-\> Laundering.  
* **Transitions:** Gated by "Success/Fail" checks against the Risk Meter.  
* **Feedback:** The UI must provide "Debug" feedback after a failure.  
  * *Example:* "You were caught\! Reason: Your IP address (New York) was 3000 miles from the Billing Address (London). Next time, use a UK Residential Proxy."

### **9.2 The "Blue Team" Debrief**

After the simulation campaign, the curriculum flips to the "Blue Team" (Defense) perspective.

* **Activity:** Students engage in a "Rule Writing" exercise.  
* **Task:** "You just lost because of a Geo-Mismatch. If you were the bank, what rule would you write to stop that?"  
* **Outcome:** Students write pseudocode: IF (IP\_Country\!= Bill\_Country) THEN Block\_Transaction.  
* **Synthesis:** This cements the learning. They understand the attack vector, so they can engineer the defense.51

### **9.3 Progression to Advanced Topics**

For 10-12 year olds mastering the basics, the game introduces advanced concepts:

* **Machine Learning Defense:** The "Anti-Fraud System" learns the player's patterns. If the player always buys $50 cards, the system starts flagging $50 orders. The player must randomize their behavior.  
* **2FA Bypass:** The concept of "Sim Swapping" or "OTP Interception" (conceptually handled via expensive "Social Engineering" cards).15

## ---

**10\. Conclusion**

The *Red Team: Financial Defense* framework offers a robust, intellectually stimulating environment for gifted youth. By simulating the **Reconnaissance, Testing, Evasion, and Laundering** lifecycle with high fidelity, the game satisfies the target demographic's need for complexity and systems-based learning.

The integration of the **Risk/Heat Meter**—governed by the real-world variables of Velocity, Fingerprinting, and Geolocation—transforms abstract cybersecurity concepts into tangible game mechanics. The **High Stakes** economic model serves as a powerful deterrent, demonstrating the volatility and inefficiency of cybercrime while teaching critical lessons in risk management and digital economics.

Ultimately, this adversarial simulation does not train criminals; it inoculates defenders. By exposing the mechanisms of fraud, we strip away its mystery and empower students with the "White Hat" mindset necessary to secure the digital future. The game teaches that in the cat-and-mouse game of cybersecurity, the mouse might win a few rounds, but the house (the system) always has the mathematical advantage.

## ---

**References**

37

The lifecycle of a gift card: how selling store credit became a business. Business Analyst Learnings.

38

Gift Card Life Cycle. BluEnt.

16

Cyber Signals issue 7: Inside the growing risk of gift card fraud. Microsoft.

9

Deconstructing the Cashout Attack Kill Chain. Radware.

40

Return/Refund Fraud Prevention. Bank of America.

1

Gamification of Cybersecurity Education. arXiv.

28

What Is Device Fingerprinting? SEON.

20

Velocity checks in fraud detection. Signifyd.

12

Dark Web Data Pricing 2025\. DeepStrike.

21

What is a velocity check in payments? Stripe.

10

Fraud Score: How AI calculates transaction risk in real-time. Sift.

33

Datacenter vs Residential Proxies. Massive.

24

Behavioral biometrics: mouse movement & keystroke dynamics. IEEE.

2

Gamified Cyber Security Training. Hoxhunt.

36

Money Laundering. Wikipedia.

7

What Is Ethical Hacking? A Kid's Guide to White Hat Hacking. JetLearn.

#### **Works cited**

1. A Case Study in Gamification for a Cybersecurity Education Program: A Game for Cryptography \- arXiv, accessed February 1, 2026, [https://arxiv.org/html/2502.06706v1](https://arxiv.org/html/2502.06706v1)  
2. Does Gamified Cyber Security Training Actually Work? \- Hoxhunt, accessed February 1, 2026, [https://hoxhunt.com/blog/gamified-cyber-security-training](https://hoxhunt.com/blog/gamified-cyber-security-training)  
3. Level up\! These games will make learning about cybersecurity fun \- WeLiveSecurity, accessed February 1, 2026, [https://www.welivesecurity.com/en/we-live-progress/level-up-games-make-learning-cybersecurity-fun/](https://www.welivesecurity.com/en/we-live-progress/level-up-games-make-learning-cybersecurity-fun/)  
4. Spoofy uses gamification to teach children cybersecurity skills | CGI.com, accessed February 1, 2026, [https://www.cgi.com/en/article/esg/using-gamification-to-teach-children-cybersecurity-skills](https://www.cgi.com/en/article/esg/using-gamification-to-teach-children-cybersecurity-skills)  
5. Exploring the gamification of cybersecurity education in higher education institutions: An analytical study \- SHS Web of Conferences, accessed February 1, 2026, [https://www.shs-conferences.org/articles/shsconf/pdf/2023/15/shsconf\_eimm2023\_01036.pdf](https://www.shs-conferences.org/articles/shsconf/pdf/2023/15/shsconf_eimm2023_01036.pdf)  
6. Black hat, white hat & gray hat hackers \- Kaspersky, accessed February 1, 2026, [https://www.kaspersky.com/resource-center/definitions/hacker-hat-types](https://www.kaspersky.com/resource-center/definitions/hacker-hat-types)  
7. Ethical Hacking for Kids \- Guide to White-Hat Hacking \- JetLearn, accessed February 1, 2026, [https://www.jetlearn.com/blog/what-is-ethical-hacking-a-kids-guide-to-white-hat-hacking](https://www.jetlearn.com/blog/what-is-ethical-hacking-a-kids-guide-to-white-hat-hacking)  
8. Phone Number On Dark Web | Dark Web Price Index \- Enfortra, accessed February 1, 2026, [https://enfortra.com/your-personal-data-is-worth-1000-on-the-dark-web/](https://enfortra.com/your-personal-data-is-worth-1000-on-the-dark-web/)  
9. Deconstructing the Cashout Attack Kill Chain: Five Overlooked Indicators \- Radware, accessed February 1, 2026, [https://www.radware.com/blog/threat-intelligence/deconstructing-the-cashout-attack-kill-chain/](https://www.radware.com/blog/threat-intelligence/deconstructing-the-cashout-attack-kill-chain/)  
10. Fraud Score: How AI Calculates Transaction Risk in Real Time \- Sift, accessed February 1, 2026, [https://sift.com/blog/eu/fraud-score-how-ai-calculates-transaction-risk-in-real-time/](https://sift.com/blog/eu/fraud-score-how-ai-calculates-transaction-risk-in-real-time/)  
11. Overview of device fingerprinting \- Dynamics 365 Fraud Protection \- Microsoft Learn, accessed February 1, 2026, [https://learn.microsoft.com/en-us/dynamics365/fraud-protection/device-fingerprinting](https://learn.microsoft.com/en-us/dynamics365/fraud-protection/device-fingerprinting)  
12. Dark Web Data Pricing 2025: Real Costs of Stolen Data & Services \- DeepStrike, accessed February 1, 2026, [https://deepstrike.io/blog/dark-web-data-pricing-2025](https://deepstrike.io/blog/dark-web-data-pricing-2025)  
13. How Prices are Set on the Dark Web: Exploring the Economics of Cybercrime \- LevelBlue, accessed February 1, 2026, [https://levelblue.com/blogs/levelblue-blog/how-prices-are-set-on-the-dark-web-exploring-the-economics-of-cybercrime](https://levelblue.com/blogs/levelblue-blog/how-prices-are-set-on-the-dark-web-exploring-the-economics-of-cybercrime)  
14. What Are Device Fingerprints and How Can They Be Used for Fraud Detection?, accessed February 1, 2026, [https://transmitsecurity.com/blog/what-are-device-fingerprints-and-how-can-they-be-used-for-fraud-detection](https://transmitsecurity.com/blog/what-are-device-fingerprints-and-how-can-they-be-used-for-fraud-detection)  
15. A Guide to Account Takeover (ATO) Fraud Prevention & Detection \- Feedzai, accessed February 1, 2026, [https://www.feedzai.com/blog/the-comprehensive-guide-to-account-takeover-fraud-prevention-and-detection/](https://www.feedzai.com/blog/the-comprehensive-guide-to-account-takeover-fraud-prevention-and-detection/)  
16. Inside the growing risk of gift card fraud \- Microsoft, accessed February 1, 2026, [https://www.microsoft.com/en-my/security/security-insider/intelligence-reports/cyber-signals-issue-7-inside-the-growing-risk-of-gift-card-fraud](https://www.microsoft.com/en-my/security/security-insider/intelligence-reports/cyber-signals-issue-7-inside-the-growing-risk-of-gift-card-fraud)  
17. Account Takeover (ATO): How Attacks Work & Prevention \- Vectra AI, accessed February 1, 2026, [https://www.vectra.ai/topics/account-takeover](https://www.vectra.ai/topics/account-takeover)  
18. Teaching About Digital Footprints to K-12 Students \- Learning.com, accessed February 1, 2026, [https://www.learning.com/blog/digital-footprints/](https://www.learning.com/blog/digital-footprints/)  
19. Understanding the Digital Footprint in the Classroom and Beyond \- GoGuardian, accessed February 1, 2026, [https://www.goguardian.com/blog/understanding-the-digital-footprint](https://www.goguardian.com/blog/understanding-the-digital-footprint)  
20. Velocity checks in fraud detection \- Signifyd, accessed February 1, 2026, [https://www.signifyd.com/blog/velocity-checks-fraud-detection/](https://www.signifyd.com/blog/velocity-checks-fraud-detection/)  
21. What is a velocity check in payments? What businesses should know \- Stripe, accessed February 1, 2026, [https://stripe.com/resources/more/what-is-a-velocity-check-in-payments-what-businesses-should-know](https://stripe.com/resources/more/what-is-a-velocity-check-in-payments-what-businesses-should-know)  
22. Velocity Check: Fraud Prevention Technique \- SEON, accessed February 1, 2026, [https://seon.io/resources/dictionary/velocity-check/](https://seon.io/resources/dictionary/velocity-check/)  
23. Velocity limits in payments for dummies \- NORBr, accessed February 1, 2026, [https://norbr.com/library/paydecoding/velocity-limits-for-dummies/](https://norbr.com/library/paydecoding/velocity-limits-for-dummies/)  
24. Multi-Modal Adversarial Activity Detection Using Keyboard and Mouse Dynamics, accessed February 1, 2026, [https://ieeexplore.ieee.org/document/11105233/](https://ieeexplore.ieee.org/document/11105233/)  
25. What is Behavioral Biometrics? How GeeTest Use It to Detect Bot Traffic?, accessed February 1, 2026, [https://www.geetest.com/en/article/behavioral-biometrics-bot-detection](https://www.geetest.com/en/article/behavioral-biometrics-bot-detection)  
26. Mouse Dynamics \- Plurilock, accessed February 1, 2026, [https://plurilock.com/deep-dive/mouse-dynamics/](https://plurilock.com/deep-dive/mouse-dynamics/)  
27. User Authentication Method Based on Keystroke Dynamics and Mouse Dynamics with Scene-Irrelated Features in Hybrid Scenes \- NIH, accessed February 1, 2026, [https://pmc.ncbi.nlm.nih.gov/articles/PMC9460698/](https://pmc.ncbi.nlm.nih.gov/articles/PMC9460698/)  
28. What Is Device Fingerprinting & How Does It Work? \- SEON, accessed February 1, 2026, [https://seon.io/resources/device-fingerprinting/](https://seon.io/resources/device-fingerprinting/)  
29. IP GEOLOCATION SERVICES \- The Fraud Practice, accessed February 1, 2026, [https://www.fraudpractice.com/technology/ip-geolocation-services](https://www.fraudpractice.com/technology/ip-geolocation-services)  
30. How Does Device Fingerprinting Work? A Comprehensive Guide \- CrossClassify, accessed February 1, 2026, [https://www.crossclassify.com/resources/articles/how-does-fingerprinting-work/](https://www.crossclassify.com/resources/articles/how-does-fingerprinting-work/)  
31. The Development and Impact of Browser Fingerprinting on Digital Privacy \- arXiv, accessed February 1, 2026, [https://arxiv.org/html/2411.12045v1](https://arxiv.org/html/2411.12045v1)  
32. A Comprehensive Analysis of Device Fingerprint Spoofing Techniques \- Incognia, accessed February 1, 2026, [https://www.incognia.com/blog/device-fingerprint-spoofing](https://www.incognia.com/blog/device-fingerprint-spoofing)  
33. Datacenter vs Residential Proxies: 2025 Comparison Guide, accessed February 1, 2026, [https://www.joinmassive.com/blog/datacenter-vs-residential-proxies](https://www.joinmassive.com/blog/datacenter-vs-residential-proxies)  
34. Residential Proxy: Detection Evasion & Fraud Prevention | Fraudlogix, accessed February 1, 2026, [https://www.fraudlogix.com/glossary/what-is-a-residential-proxy/](https://www.fraudlogix.com/glossary/what-is-a-residential-proxy/)  
35. Mitigating Fraud with IP Geolocation | by ipapi, accessed February 1, 2026, [https://ipapi.medium.com/mitigating-fraud-with-ip-geolocation-c8220795fcf9](https://ipapi.medium.com/mitigating-fraud-with-ip-geolocation-c8220795fcf9)  
36. Money laundering \- Wikipedia, accessed February 1, 2026, [https://en.wikipedia.org/wiki/Money\_laundering](https://en.wikipedia.org/wiki/Money_laundering)  
37. The Lifecycle of a Gift Card: How Selling Store Credit Became a Business, accessed February 1, 2026, [https://www.businessanalystlearnings.com/business-matters/2025/3/12/the-lifecycle-of-a-gift-card-how-selling-store-credit-became-a-business](https://www.businessanalystlearnings.com/business-matters/2025/3/12/the-lifecycle-of-a-gift-card-how-selling-store-credit-became-a-business)  
38. Understanding the Gift Card Life Cycle: From Issuance to Redemption \- BluEnt, accessed February 1, 2026, [https://www.bluent.com/blog/gift-card-life-cycle](https://www.bluent.com/blog/gift-card-life-cycle)  
39. Behind the Scenes of Gift Card Security: Leveraging Advanced Technologies and Industry Collaborations to Protect Prepaid Products \- Total Retail, accessed February 1, 2026, [https://www.mytotalretail.com/article/behind-the-scenes-of-gift-card-security-leveraging-advanced-technologies-and-industry-collaborations-to-protect-prepaid-products/](https://www.mytotalretail.com/article/behind-the-scenes-of-gift-card-security-leveraging-advanced-technologies-and-industry-collaborations-to-protect-prepaid-products/)  
40. Return & Refund Fraud: What It Is & How to Prevent It \- BofA Securities \- Bank of America, accessed February 1, 2026, [https://business.bofa.com/en-us/content/return-refund-fraud-prevention.html](https://business.bofa.com/en-us/content/return-refund-fraud-prevention.html)  
41. Chargeback vs. Refund: How Do You Prevent Chargebacks and Refund Fraud?, accessed February 1, 2026, [https://sift.com/blog/chargeback-vs-refund-how-do-you-prevent-chargebacks-and-refund-fraud/](https://sift.com/blog/chargeback-vs-refund-how-do-you-prevent-chargebacks-and-refund-fraud/)  
42. What is refund fraud? How to protect your business \- Riskified, accessed February 1, 2026, [https://www.riskified.com/learning/policy-abuse/refund-fraud/](https://www.riskified.com/learning/policy-abuse/refund-fraud/)  
43. How to sell on G2A.COM – G2A.COM \- Official Corporate Website, accessed February 1, 2026, [https://www.g2a.co/marketplace/how-to-sell-on-g2a-com/](https://www.g2a.co/marketplace/how-to-sell-on-g2a-com/)  
44. Grey Markets for Digital Gaming- Are they morally correct? What are they? How do they work and where do sellers get their codes from \- Reddit, accessed February 1, 2026, [https://www.reddit.com/r/Games/comments/5hx94t/grey\_markets\_for\_digital\_gaming\_are\_they\_morally/](https://www.reddit.com/r/Games/comments/5hx94t/grey_markets_for_digital_gaming_are_they_morally/)  
45. Cryptocurrency tumbler \- Wikipedia, accessed February 1, 2026, [https://en.wikipedia.org/wiki/Cryptocurrency\_tumbler](https://en.wikipedia.org/wiki/Cryptocurrency_tumbler)  
46. Mixers and Tumblers Primer: Overview, Types, Pros and Cons, Legal Status and How They Work | Merkle Science, accessed February 1, 2026, [https://www.merklescience.com/blog/mixers-and-tumblers-primer-overview-types-pros-and-cons-legal-status-and-how-they-work](https://www.merklescience.com/blog/mixers-and-tumblers-primer-overview-types-pros-and-cons-legal-status-and-how-they-work)  
47. A guide to fraud scores and scoring models \- Riskified, accessed February 1, 2026, [https://www.riskified.com/learning/ecommerce-fraud-prevention/fraud-score/](https://www.riskified.com/learning/ecommerce-fraud-prevention/fraud-score/)  
48. Fraud Scoring: What Is It & How Does It Work \- SEON, accessed February 1, 2026, [https://seon.io/resources/fraud-scores-how-to-calculate-them/](https://seon.io/resources/fraud-scores-how-to-calculate-them/)  
49. Standard risk rules | Adyen Docs, accessed February 1, 2026, [https://docs.adyen.com/pt/risk-management/configure-manual-risk/standard-risk-rules](https://docs.adyen.com/pt/risk-management/configure-manual-risk/standard-risk-rules)  
50. The Three Stages of the Bank Fraud Lifecycle \- SQN Banking Systems, accessed February 1, 2026, [https://sqnbankingsystems.com/blog/the-three-stages-of-the-bank-fraud-lifecycle/](https://sqnbankingsystems.com/blog/the-three-stages-of-the-bank-fraud-lifecycle/)  
51. K-12 Educational Cybersecurity Scaling Program Designed to Meet Industry Needs, accessed February 1, 2026, [https://micronanoeducation.org/wp-content/uploads/2024/04/J-ATE-3-1-K-12-Educational-Cybersecurity.pdf](https://micronanoeducation.org/wp-content/uploads/2024/04/J-ATE-3-1-K-12-Educational-Cybersecurity.pdf)  
52. Riskio: A Serious Game for Cyber Security Awareness and Education \- ePrints Soton \- University of Southampton, accessed February 1, 2026, [https://eprints.soton.ac.uk/441632/1/Riskio\_A\_Serious\_Game\_for\_Cyber\_Security\_Awareness\_and\_Education.pdf](https://eprints.soton.ac.uk/441632/1/Riskio_A_Serious_Game_for_Cyber_Security_Awareness_and_Education.pdf)

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB8AAAAZCAYAAADJ9/UkAAABtklEQVR4Xu2UPyjFURTHj79RCMVAkWIyWKSUDGJSTIpIUUzEYjFYSJSUTcoixeJPMshEKQtlQLKI5L8km4Tv6dz33nnn+fGbGPw+9em9c8499/7e7977iAL+O/HwCJ77cM31PMIreAEv4S1sd7UQ1fAOXrvPpuhyhAz4AZ9gPsyCmTAHFsEOkgXX3fhEOO96FmCyy1te4TAssQULT9Rrcinqex8cUHEzSc+OymnKyPuhYuCJSlXMCx+oeAg2qriSpIdfvYW3ctcmveDXwvsWp3KjcFbFusbw9vDibyTboOmBMybnSTd8gMtwEx6STNymBxn41/Ge8rgCleeHOiU5N75YhOOwFtbDCZJJ8/SgLzgjGVelckuwRcU/cgOLVZwNT1TMr7VfxSG2SBZvdXED3AhXfcCHjCfQ5MJOFfNVG1NxiDmS3kGYRvLAfDV9w9fLLq7h63IMC20BjJD0TsMpir6Kvlgh78X5hE/CVVtwdJH08t7vU+yp/5Z0kn81u3gSrIDbrlYTXQ5TR5HrVm5qnvDE9yRN3Mw+O19c/t197rmer+BDyr18O36dBJI/lFRbCAgI+FM+AUOSYoSNsU90AAAAAElFTkSuQmCC>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAYAAACbU/80AAABl0lEQVR4Xu2VTShFURDHR0K+ip2PjY+VxMYCa0sbKykiUQoLGyLlO1HsEXmULBRlbUNJ2VgoFhY+FpQVCZHiP2Zu7zS95N133+7+6tc9M3Ne53bm3POIQkJi8w3vYbbGKTAP9mvtWHNJgxfZskmFF+d6hy0ECS/QbZPKKUl93BaChBcot0mSNnyQ1OtNLTAK4J1NKqMki6/aQpC0wIgT82Grg7vwE87ANKceOMskX8AlvFBP4CSsdOYljStYbZN/0AWXYLst+IE/Le5xPOTCL1hqCzE4sgnLJsX3AlmwEd7aAsiB+U7MZ2lanzHhW++B/v8CTSRbfwY3nHwZXICDcA/2wQaSi20fzkWnCtzvR/gK3+A7ySFMdScZBuChjq9hp47T4Tls1rgKLuq4AmboOCF4p55hm8bc/xIdD8MnkltyCo6QtILp1WfC1JK0qVjjG5LdyoTbcE3zlh19ei/km0L44sQR2AprYA9ccWp8dXs7xW3l345Fy/6ZJdnmCXhA0YPFp34dDpG0YB4WaY0PJMfeX3xIyC8/b+RLqC+TmFUAAAAASUVORK5CYII=>

[image3]: <data:image/png;base64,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>

[image4]: <data:image/png;base64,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>

[image5]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACwAAAAYCAYAAACBbx+6AAACKUlEQVR4Xu2WTYiOURTH/+Sj8ZHZMY2IRhjEZsxy2NnZWDCR2KBB+ciYpiTNjGYaJUK+Z4YiNZFYmMjOzsaKIbLxXbPxsZDM//Q/zzzXMRb06n2b3n/9eu79n1Pvee899z4PUFZZY1PLyGsyhYwjM9y7SX6SvXlqaWgTuRxNqgoq+D2ZHGJF1Xmo6KgFUMHG0hArqp6T2dGkdkPF3o+BYqoaKipqDXlLnpKaECuqNkIFb4DaooncIUPkCEqsd00XoIK3Q8V2k+/kBHRjlJxe4veWaHOvMfj/UyvI2WhGbYEKi4k97ncGP1NDNP6gxfi7ljocjairyPs31Sv3m30+gVT4uBZ6wURVkpnB24HR22paNKC8VdFMNZW8gwqbE2Jv3N/j8w6ylZwiT0gfqfPYLHKdHCJHyRno5rkCvXAsd7rnziMXSSs5TQagxTDZPT/qbljgI/lCvjqff8lQq/wgj0gLuY18hW9kSdBK2bW3PvFeIP8zVnAm2wHLXe3zzeRZHsauZPxPmk/WQcVk22rPDyMZwEGowPGJZ7tj1+MSaDEyWUGDyfwYOZfM+5NxwWS7Y0XY1k2E3oDpj1qRWYvtJA+Q96ttf5r7GLqFLG4L8Qlq04JqG3kInWY7YMdJVxK/BK266RrU1yd9bjfRPh8vhFrOetru/UXkm48Lqnrou2Otz+3A3SL7Sbs/M9mBvQd9QJmWk15yALp97kIHcCWZBPXzXM8tq6wxo2EgLGqtAi84IAAAAABJRU5ErkJggg==>

[image6]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAYAAAD6S912AAABP0lEQVR4Xu2TvytGYRTHj5+vJMqvRUqRYjewiUGYTDIYDCZlUmJQBpTif8BilUHvYFDKYpCBRcliMFhIofgcz3O9zz3JfXve9f3Up+79nnNP98e5ImUCmnEah7DBZ23Y+dtRJK24hhVBNoBf+Ia5IC+KYxt4LvHUhlk04YcNPdu4asMsRsU9Wo0twAz22TCLFvzEK1wW9+6qUh0R7Ii7y8RHnEh1RHCIT1IY+ordqY4IdG0G8V7c0PlUNYNqfJb07iXMiRvYYwv/oXeiF3WYvBKv8czkutx1/rgxLCSsiBu4J4U/oRY38AHbfaZ04Rbeifs933EkqP+QxyXcF/cBNvEWj7A/6FN0WD2++PNz+WPgcHCsy7uAvUEWoo84hTf+fF3c/pbEgbjXoeyGhVhOcBbHcczUopjEC1y0hTKl8w21GDNvJo9TyAAAAABJRU5ErkJggg==>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAAbCAYAAACwRpUzAAAAnklEQVR4XmNgGOTADIgnowvCwG4gvoAuCAIsQPwViKehS4CAMRD/B+JIZMF8ID4NxHehkjeB+AwQK4EkRYBYBYh3AfFjKBuEGUGSMPAUiFcgC8CAAgPEyFw0cTCIZoBIGqFLgMB0IP4CxMxQPg+SHMMlIN4HZTMxQAKDFSb5DIinQtk1QJwIkwCBQiC+D8RLgLgeWQIGxIGYF11wJAAAQfkZ6sJew/kAAAAASUVORK5CYII=>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAYAAAD6S912AAABUUlEQVR4Xu2UPyiHQRjHH/8NSvlXkokUuwGTMiiz/JlkkMFiUGKQhUQGJTsZGKWUwWA3yGLEYjDIIIrwOc+d392R9+csBp/61Nv3ed7r7t67V+QfjyocxE6ssFktNn505EkNzmGBl7XjKz5gmZfnxX4cWE7wKA6zqMSnOLQs42wcZtEjurSSuADD2BqHWVTjM57itOjeFQUdCayKztJ5jX1BRwI7eCO5Qe+xKehIwBybDrwQHXQsqGZQjLcSnj3HqOiAzXHhO8xMzEsNUV6IZ3gc5Q53gz4xIzrgpuRuQiku4BXW2cxnBKdwG8fDksihaHFL9AMs4jnuYZvX5xjCXft8iQNe7Z1u79kc3gls8TKfcnzEXtF7/4L1QccP6RIdxOxfv+hKfoX5hbkTcYAbYTmNSVzDO9FZJmO+vFmi+YkYVrxaEuYCrOMSzsvXF+GP8wbYiTg8AFHTYQAAAABJRU5ErkJggg==>

[image9]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAYAAAD6S912AAABT0lEQVR4Xu3UvytGURzH8a/fC8nPgUwkDDYDG8niH8BokGJSJAalMAgrA+WxkDJIKYOBshlksfmxUAaTFIr36ZzrnvM13Me1Pp961enzPc/p3ue59xHJxUslBtCFUtfVoOFnR5apxhzyvK4DX3hDiddnlSNduFziVJdJKceHLl2WMavLpPSKvbUiPSBDaNVlUqrwiStMi/3uCoIdKbIq9iojj+gPdqTIHp4lPvQVjcGOFDGPTSfuxB46Ekxt6sTe0TYq/EEhXiR89qIMiz2wSQ9c5rGvS3Ml5kP1qs/HNc5U7+ccY7qcEXtgRuI3oRiLeECt66KY21vBBt7RFo5FTjCJHbE/wBJucCi/N5fhHn0YxFM4tun21ubhHUez1/kxb8utWy9g15ulyjE23foCoxL/G6XKOqbc2rz3LViLx39Pu9jnbgIH2EJPsCOXf+Ubrxs6aXTdoWgAAAAASUVORK5CYII=>

[image10]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAZCAYAAADTyxWqAAABSklEQVR4Xu2TPyiFURiHX/8WRUpM3EWUQbEoUqJM7qakZGCiKGWQRXcySLEoFoNRDFcpJTaTwUgpm0KRRUmK59z3u773HOXej/U+9dQ5v/ect+/POSIloANHsC2ad5pa0fTgER7gJj7gLO7bRcXQhc84YLJK/MR5kxWkW3TTcFiAFywPw9+YE222FhZgMQwK0SvazHmIk9jkrUhABZ5I3DDvsV2UBPddpvEU3yRu+G+qcUH8ZhO4hWMm+8FSGBiuzLgBr3HcZB51eBOGhgszdk/7js0m80jjB7aEBdHbYF9zEG+xButN/s2q6IYd8Q9mSvSp7LnL4B2u4y6OmlqOc5wRPRZPuIcboptWRK9TnjNcjsZ9eGlqOfrN2F0pd1insNbkjip8xdZo7n7CfVxORjs+mvk2Zs08Me67ZkSv25Bf+huNWBaGJZLzBQlMPE4kRPtHAAAAAElFTkSuQmCC>

[image11]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAAZCAYAAAB+Sg0DAAACnklEQVR4Xu2WSchNYRjH/2aZQkSirlCmlVLYsWFBysLCTiLChoxJho1MZVaGPqQMfQspU4aNxI5SIgsZwocoYxT+/57nfPecp3Pv3dyvzq37q1+d8zzvfe55zzucF2jSpEk96URf0Hf0LX3v15M9f9vjr+lL+oZO91yh+Uc/08ExQUbC8j/pqJArLHrg5THoHIDlN8ZEkdEDj4tB5zEsPyUmikoJtk7yGALrzFfaNeQKy0LY+rlBr9GrKR/AOnSlvXUDcJpupVOD02AdUYfWtLduALQlj45B5wmsQ8k2Xot+dDdtCfE8tMkci8EqqHYLbNetyBjYA+cxFJb7QruEXCU609n0d0zkUKJ/YrAKqq26vWIizVJU7tACWO5yTNRgGb0bgzlMot9jsAY1615E5Q4dh+VWx0SKgTFALtDtIdYDNiJpVPc67R/ioifyZ0Wsm6Ev/YT8DmlYX8Fy2hwiA+gluoruobdgxyjZRmd4u+50Jz0I21j0Aod7TiP/jJ6ncz2mju+jW+gheg7l/1ftpG4GLfCPsOH+4eqcph+MpR9CTkcenfH0Z0KL8z6d6PdL6CO/nkB/wd6wOIPswj9MN8HWg9bmfDoH9nkQ6kAyCsNgL7Tk96qd1K0r2uLvpe6P0P1+vYLe8WudLP4ie/47Rc/C1s832o2uhM0GvSB1YIS3nQU7OCeododwk+5I3T+l8/y6lW6mvWEj8Txp5Oi0vpgugtUR+o2m3QZk2+s/9AI0/TWiaqe6dUdb/VG6C/bhfZjK6e1rtGb6ffLRXgtbR8kD9YFtCOtRPiNqczhJ19FtdC9sCmoEhWondTuME7APaZq482nzyTsHas3qrBgZlLqu+s2pF9rRhL7Ymm6lcqox0TTSlNBUGh9yTZoE/gPPKIsebnyqrgAAAABJRU5ErkJggg==>

[image12]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAZCAYAAADe1WXtAAABRElEQVR4Xu2TvytGYRTHv5QfkTIqDFaTRVL4D5SSRYrRaJZkMFJWC8WsLAYLZaBYLRbKz7CxKInvt3Nennvu2/u+Bqb7qU/3Pt/TeW73PucCBX/FKX2iN/SW7no+Qh/pPb2md34/5PUGrz/4ddXzb8bpJ70KeRM989oCbcyWsU8PaS+tDzV0wxpfQ95BX7y2GGpiOgYprbBGmbJJjz1fC7UuWheyHG/IbtpPd+ic51tJTWyHdVl0COmmB7QH9orK95LaIPIPKcs5fjadpMt+P+r5ia/1yjqcTl9X5AjW3ALbQN9ZaISUX/h6BjYJNaH5VPMSnUpyjYvyZ9oGe2BzUq/IBqxZ3zI9VY2V8nfYgE8ktaqswJoHQq6BV1564K+YR/b0U/RTfNC+WKjGLPJ/VIlLuh7DWtBMDsfQGaPtMSwo+Ae+AMmaSYfI06rJAAAAAElFTkSuQmCC>

[image13]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAE0AAAAZCAYAAAB0FqNRAAADV0lEQVR4Xu2YWahNURjH/6aSKbPwICGUSDJlKLOUWaYi8maKF2W+hgdRMsvwRClKhOLFg7mQEEIeZB4SnoQM/79v7XvWWfY5+9zrdu5J+1f/Ovv71rp77bW/9X3fvkBKSkrK/8dN6h31nHpJvXX2ke73K+qZ80ndnb8p9YZ67cYtc/ZSoAY1glpHraR6ZbsT6UgtROZZY5lK/aIeU809e13qvvMtpup4PqGNOwm7SalQmzpM3aKmUYtgL32tPygPc2HPvIQ6R12iamWNcLSHbcyHwN6O+uJ8+iMhO0JDCfAI9rAhH6ljoTFAp+UhsjdJwXLPuy6nEWxjfsBCO+Iodc351nt20ZU6Fdiqmx6wtR4KHbDN1MblYx5sfhky+3CQ2h8NCPkOm9DEXQ+ChfkqZ9/l7BHasC6BrboZDVvr3tABO67y5aM19Q027go1A5ay2vqDfFQMNLgDVZO6SLWhFjj7kcxQjKG2edeVZSa1ugKabdNyMgvxL1jcQPKmiWHUZ2TSVc4NEzrLGtgbFqaqOkK7LXuUJ1QM9BaiiPwXdK/JOTSJmkhNoMY79bVpOVHF01p3hg5yHYVtWmfqLnUHNl6/W2SN8LgKGzQKlsdUOUUU8rqpWErNd79LjSjSdocOFBZpPWFtlU6SctonZI5qbAU9AxugIzPFs/dx9iewdiRnCS4Bohccl7hvI3nTLlBbvWsdTfWxmhfb66niyOlPEp2cXef7AKxprCrmUJsqIPVc+VA+1lpV9UOeUu9Do4cCQnOV03wGO3tsPlVil/NrYFcDK/tPWCObC7Utfrui6yTUIig6CpWOTxLKQUovPmp49Vx66RH9YHkyQmvXl41yuE99WGehE/cXa2Cbo77ER5VU/ZtuqqiLYxy1mbrsrqfDKpAWW2yU1/SQ3TybokTriT6LGsCeR887MBpEtlMPqJaebQN1HtkBUY4qj/5wq9ABC+stodHRkFpBDaVeOJv6Hc2JvVERKIN9E+vbcw/sG7m/P4Cchn0uNfNsytX7YL3acVj+Pov4PfmD8sGA0OhQYdDbiUPRVA+2OL93i6tgxUTRom/PsVTjwJeECoDandjkX1UoovTfkCHuWi9ATXFKAhupE9RyanjgS8mD8lt1JP+UlJSUlErwG3LPxPTcTjTQAAAAAElFTkSuQmCC>

[image14]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAE0AAAAZCAYAAAB0FqNRAAADZUlEQVR4Xu2YaahNURTHl3lMppAhGTNlSKYMRRlSwiNTSHwzRSIyDx9IScbC+0IpfCBDKflCKISUQkTGhySExMP/39q7u++659z7Ht67L86v/r171lr7nH32XmevvZ9IQkJCwr/Hdeg19BR6Dr1y9hHu9wvoifNR3Z2/IVQEvXRxy5y9IlAJGg6th1ZCvdPdsXSF5kMDoDrQUGgp1DQM8kyCfkL3ocaBvSZ0x/kWQtUCH+HAnYDaG3s+qQodgm5Ak6EFopO+NgyKYYrou1LF7u8eqHoY5GkjGvDW2FtDX5xvkfGRHdZQAbgHnbVG8A46ao0GJk+hNcZRT1Kjy9T2HIGuON+GwE46QyeNLd/0EO3rQesQHUwOXDYmSikGjXwTfWADdz1YNM1XOfsuZ/dwwDoZW74ZJdrXvdYh+rnSlw0/aF2g5VCvdHcmLAa8aTuoMnQBag7Nc/bDqVAZDW0Prn+XadDqUmimNotlhkRPMLkmuQetQLSwHXO/mZlb0iIMd0Vv2geaI1p1yFRn9+sEi8ElSWXkn8BnTYgROz0eGgeNdeqnzWJh5WNfd1oHuCq5B62/aFsmDVki2oYFJZLLogEjRdcxVk7iU54PJYuhue53HMNEZ3ujdZQxPtN2W4eULNMsA0XbcDwiOS0awE+G37anr7M/EN2OXISqBP4omIWsVAeso4zxE7zPOsAtyT1oPaGOwTXXbLb5ENjSYMVhwDZj7+Ds3I7sF900lgQuvJz5bMyCNpdC3HNlg+sx+8qqb3kMvbHGgGbQd+gjVMvZfDV+5oMsXNgZ8NXYuYGl/YfoRjYbzEBmIzOtGGqV7s6AnWJ2lFQ5qxm4LZmfEze8fC9OuofrF9dJTwvRPh8PbGNE352FIZI1ogH2k+KiyJvxocy6OLqJtuWxg0XjYbq73GB2c/vE/nhYdd9L6ghYV/R9+L6DfBA4J1qEPGegT6IZHAkrD28cdc5iWm+1xgDOGs+ojdw193eFKXe5s05068CzJ49BRaLnyZBTokdE32fSUnSrxT3oJugRNCTwZ8DRZLWIgoWBsxPHeUlffG9C04PrfNBEdKvAT6y+8eWiLTQbqm0dfwseuz6LVl3i1zPOWraB/u/hjHJvxPVshehCzKMM/72SkIUaksosVlFeJyQkJCRUYH4By/fHMguTWMAAAAAASUVORK5CYII=>

[image15]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAAAZCAYAAACb1MhvAAADWUlEQVR4Xu2YaaiNURSGl3keSoaMN8IvP4gISaaEDBkzFElJyJQxiTL9kCHiB8UPSaaEMpVkSpJESTJkvIZEGTJ7X2tvZ591v++cw825R31Pvd32u/Y+Z9/9rW/vtY9IQkJCwv/PFegF9Ah6Au1zfl/oOfQUeuhiVHsXr+Piz9zfJc4va2pCI6G10CyoaXo4I5Wh8dBqqIWJpTEK+gHdMX5V6IaLzYYqpYflEnQEag2VM7GyoBF0DToE9YfWiD7MQWGnGHpD56AV0EDoMzQjrUdAkeiivDZ+c+iDi801MTLEGmVIM+grtMj47UTnP934IUyE96L9ujnvpWsP8J1CaosGvxl/D3TRxVaaWBvTLmtmis5zsvEbOv+o8S3cgqZA5V2bY95AVX73MHwR7eTpDu2GFjt/axAjTPtCgq8f5znG+NzT6N82fia4vXDMUhsI4bvuF4wDzkJNoKnO3+tipB+0OWj/KXyKC0QnlKt6cmAGdojOkxt+SDXnvzJ+FHw1l0NnoMEmVoJbklqwSZJa3dHOP+XaFaHzUD3X/lu4NwyP0TCnoaL7JCfPgyUT+0XnOcL4PLjofzJ+FHyQTIax0AHRfTGWC6IfzBTm6ccvIvwA+lddm3sFFdIR2iSly7rSki3Dio2fjbvQO6izDXhYHvCDV0n6l3Ix6N8XzSpmF7MspAa0ETpu/Hzi97Bxxme9SP+m8bOxS3TcaRvw+A4njd/S+TwxtonWN1HwFFpozRiY+stE/8lcla2W4unIeU4zPksj+pkOqa6iC+q3IbJOdBwzLZL1oh06GL+u87+LZmEUFaC3UBfRmi4Xeokufq4q+jUqnvqidRir9BCe9pz/hMDjPsk3x7NBtM/jwDvmvJ2BlwZXlx0sPDE5EVa+bU3M00l0LK9V86GDoteMfLMdeiCp/Zdwb2P21HJt1lucKwtVX2Px4fFQ4AHnYdXwUVKFbAlYCTNLoigWTdE45kGXoequfR3qkwrnDZYFJ0Svc3Ogw6KL1SDo01i0IvB3Zg/vkLwzbxFNnnuS5X9oJfGryaPaP6Eo+KqyrvJw4cNXIN+wBJkI9ZAMlXoE7Ms1YFn1T+EvHdw4CX/N4H5XaFengoLXEd4EWItR9leNhAhY77BITEhISEgoQH4CuFjFo54cDE0AAAAASUVORK5CYII=>