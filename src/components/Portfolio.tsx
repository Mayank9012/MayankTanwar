import { ArrowDown, ArrowUp, ArrowUpRight, Download, Github, Linkedin, Mail, Plus, MapPin } from "lucide-react";
import Contact from "./Contact";
import { Navigation, ParticleField, Scene } from "./Scene";

const email = "mayankt9043@gmail.com";
const contacts = [
  ["GitHub", "https://github.com/Mayank9012", Github],
  ["LinkedIn", "https://www.linkedin.com/in/mayank-tanwar-866414262", Linkedin],
  ["Email", "mailto:"+email, Mail],
] as const;

const roles = [
  ["Jan 2026 — Present", "Teams4U Pvt Ltd", "AI/ML Developer", "I build the company’s React website and a platform for client projects and B2B distribution. React dashboards and a React Native app share a Node.js and Firebase backend, so office and field teams can manage requests and sales together."],
  ["Oct — Dec 2025", "Crewserve Ltd.", "Web Development Intern", "I built a responsive company website and a data entry portal with React and Node.js. Firebase Authentication controlled access to company records stored in Firestore."],
  ["Sep 2025", "RGA & Co.", "Python Developer Intern", "I automated repetitive tasks with Python and Selenium and brought internal operations into a single portal built with React, Node.js and Supabase."],
  ["Mar — Aug 2025", "StyledGenie UG", "Software Engineer Intern", "I cut page load time by 40% through code splitting and lazy loading. I also built a conversational assistant that automated 70% of routine support queries."],
  ["Dec 2024 — Feb 2025", "Compucom Software Limited", "Python Developer Intern", "I built a Flask and MySQL system for 200+ users that cut task assignment time by 40%. I also built an ETF analysis tool that evaluated 50+ funds daily with Python and Pandas."],
  ["May — Aug 2024", "Robert Bosch Centre for Data Science and AI", "Data Science Intern", "I developed a Streamlit app for researchers studying genomic data from 20+ bacterial species. Automating data processing reduced analysis time by 40%."],
];

const work = [
  ["2025", "Natural language processing", "Misinformation detection", "94.33% accuracy", "I created a dataset of 3,000 statements to study misinformation in religious narratives. Combining XLNet, RelBERT and a Narrative Consistency Transformer yielded an F1 score of 0.942.", "The paper was accepted at the IKS Conference in 2025."],
  ["2024", "Recommendation systems", "Personalized learning paths", "10% higher engagement", "I used collaborative filtering to recommend what students should study next based on the preferences of similar learners. I built the recommendation engine in Python and the interface in JavaScript.", "Among 50+ students, performance improved by 5%."],
  ["2024", "Machine learning", "Emotion recognition", "91.87% accuracy", "I trained convolutional neural networks in TensorFlow to classify emotions using text, audio and visual inputs.", "I analyzed over 31,000 samples across the three input types."],
  ["2024", "Time series forecasting", "Traffic flow prediction", "5 sensor nodes", "I used historical vehicle detection data from five locations to forecast traffic flow, speed and occupancy with an LSTM model.", "The model used three to five years of sensor readings."],
  ["2023", "Software design", "Bus ticket reservations", "100+ users", "I built a C++ reservation system using object-oriented design. I added seat selection and validation to catch mistakes before confirming a booking.", "Booking errors fell by 93.34%."],
];

const skills = [
  ["Languages", "Python, C++, JavaScript, TypeScript, SQL, HTML, CSS"],
  ["Web & mobile", "React, React Native, Node.js, Express, Flask, REST APIs"],
  ["Data & cloud", "MongoDB, MySQL, Supabase, Firebase"],
  ["Machine learning", "TensorFlow, Pandas, NumPy, scikit-learn, NLP"],
  ["Tools", "Git, GitHub, Power BI, Selenium, Shopify, Streamlit, VS Code"],
];

function Links() {
  return <div className="links">{contacts.map(([label, href, Icon]) =>
    <a key={label} aria-label={label} href={href}><Icon size={19}/></a>)}</div>;
}

function Mark() {
  return <a className="mark" aria-label="Mayank Tanwar home" href="#home">
    <svg viewBox="0 0 64 40" width="60" fill="currentColor" aria-hidden="true">
      <path d="M0 36 11 5h5l7 19L37 5h23l-2 5h-9l-9 26h-6l9-26h-4L20.5 35l-7.3-20L6 36Z"/>
      <path fill="var(--gold)" d="m55 21 1.8 6.2L63 29l-6.2 1.8L55 37l-1.8-6.2L47 29l6.2-1.8Z"/>
    </svg>
  </a>;
}


const projects = [
  ["Python", "XLNet", "RelBERT"],
  ["Python", "Collaborative filtering", "JavaScript"],
  ["TensorFlow", "CNN", "Python"],
  ["LSTM", "Python", "Time series"],
  ["C++", "Object-oriented design"],
];
const tools = [
  ["React", "React Native", "Node.js", "Firebase"],
  ["React", "Node.js", "Firestore"],
  ["Python", "Selenium", "Supabase"],
  ["MERN", "NLP"],
  ["Flask", "MySQL", "Pandas"],
  ["Streamlit", "Python", "Snakemake"],
];

function Tags({items}:{items:string[]}) {
  return <ul>{items.map(item=><li key={item}>{item}</li>)}</ul>;
}

export default function Portfolio() {
  return <main>
    <div className="atmosphere" aria-hidden="true"/>
    <ParticleField/>
    <header>
      <Mark/><Navigation/>
      <a className="talk" href="#contact">Let’s talk <ArrowUpRight size={16}/></a>
    </header>
    <section id="home">
      <div className="intro">
        <p className="eyebrow">AI/ML Developer &amp; Full-Stack Engineer</p>
        <h1>Mayank<br/><em>Tanwar</em><span>.</span></h1>
        <p className="bio">I build machine learning models and turn them into web and mobile products people can use.</p>
        <div className="actions">
          <a className="primary" href="#work">Explore work <ArrowDown size={17}/></a>
          <a href="/Mayank-Tanwar-Resume.pdf" download>Résumé <Download size={16}/></a>
        </div>
      </div>
      <Scene chapter="home"/>
      <div className="base">
        <Links/>
        <a className="scroll" href="#work">Scroll to explore</a>
        <span><MapPin size={15}/> Ajmer, India</span>
      </div>
    </section>
    <section id="work" className="chapter">
      <div className="heading">
        <p className="eyebrow">01 / Projects &amp; research</p>
        <h2>Selected <em>work</em></h2>
      </div>
      <div className="sequence">
        <Scene chapter="work" labels={["Text analysis","Learning paths","Signal analysis","Traffic flow","Ticketing"]}/>
        <div className="entries">
          {work.map(([year,kind,title,metric,text,result], i)=>
            <article data-step key={title} id={"work-"+i}>
              <small>{year} &nbsp; / &nbsp; {kind}</small>
              <h3>{title}</h3>
              <strong>{metric}</strong>
              <p>{text} {result}</p>
              <Tags items={projects[i]}/>
            </article>)}
        </div>
      </div>
    </section>
    <section id="experience" className="chapter">
      <div className="heading">
        <p className="eyebrow">02 / Career timeline</p>
        <h2>Experience</h2>
      </div>
      <div className="sequence">
        <Scene chapter="experience" labels={roles.map(role=>role[0])}/>
        <div className="entries">
          {roles.map(([period,company,title,text],i)=>
            <article data-step key={company} id={"experience-"+i}>
              <small>{period}</small>
              <h3>{company}</h3>
              <strong>{title}</strong>
              <p>{text}</p>
              <Tags items={tools[i]}/>
            </article>)}
        </div>
      </div>
    </section>
    <section id="about" className="chapter">
      <div className="heading">
        <p className="eyebrow">03 / Background</p>
        <h2>About <em>me</em></h2>
      </div>
      <div className="sequence">
        <Scene chapter="about"/>
        <div className="profile">
          <h3>Based in Ajmer, Rajasthan.</h3>
          <p>I’m an AI/ML developer at Teams4U. I like working on both sides of a product, from the models that make recommendations to the screens people use every day.</p>
          <div className="school">
            <small>2021 — 2025 &nbsp; / &nbsp; CGPA 8.41 out of 10</small>
            <h4>B.Tech in Artificial Intelligence and Data Science</h4>
            <p>Indian Institute of Information Technology Design and Manufacturing Kurnool</p>
          </div>
          <p>Certified in Data Visualization with Power BI, December 2024.</p>
          <h4 id="skills" className="skills-title">Skills &amp; tools</h4>
          {skills.map(([label,list],i)=>
            <details key={label} open={i===0}>
              <summary>{label}<Plus size={18}/></summary>
              <Tags items={list.split(", ")}/>
            </details>)}
        </div>
      </div>
    </section>
    <footer>
      <div id="contact">
        <p className="eyebrow">04 / Contact</p>
        <h2>Let’s <em>talk</em><span>.</span></h2>
        <a href={"mailto:"+email}>{email} <ArrowUpRight/></a>
        <Contact/>
      </div>
      <Scene chapter="contact"/>
      <div className="base">
        <Mark/><Links/><a href="#home">Back to top <ArrowUp size={16}/></a>
      </div>
    </footer>
  </main>;
}
