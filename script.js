/* ============================================================
   EDIT HERE. Everything on the page comes from these lists.
   ------------------------------------------------------------
   Add a project: copy one block inside PROJECTS, paste it at the
   top, change the text. Add a "link" to show a "View project" link.
   ============================================================ */
      const PROJECTS = [
        {
          title: "AI Customer Support Agent",
          kind: "AI agent",
          desc: "A LangChain support agent that reads customer emails over IMAP, drafts answers, and replies over SMTP.",
          stack: ["Python", "LangChain", "IMAP / SMTP", "uv"],
          link: "",
        },
        {
          title: "Multi-Agent Triage System",
          kind: "AI agents",
          desc: "A locally run customer support system where several agents sort and route requests. It includes Amharic text-to-speech.",
          stack: ["Python", "LangGraph", "Transformers", "VITS / MMS"],
          link: "",
        },
        {
          title: "Transport Ticketing Platform",
          kind: "Full-stack · Mobile",
          desc: "A payment and dispatch platform for taxi associations with an admin web app, driver and passenger mobile apps, and a Spring Boot API.",
          stack: ["Next.js", "Flutter", "Spring Boot"],
          link: "",
        },
        {
          title: "Staff ID System",
          kind: "Backend · Web",
          desc: "A Node.js and MongoDB backend for EvaSUE Ethiopia staff records, with a Next.js portal where staff log in, view their ID, and download it as a PDF.",
          stack: ["Node.js", "MongoDB", "Next.js"],
          link: "",
        },
        {
          title: "DMC Real Estate",
          kind: "Full-stack",
          desc: "A real estate marketplace with a React client and an Express and MongoDB server.",
          stack: ["React", "Express", "MongoDB"],
          link: "",
        },
        {
          title: "Web Research Agent",
          kind: "AI agent",
          desc: "A tool-calling agent loop that searches the web and reads pages to answer research questions.",
          stack: ["Python", "Tool calling", "web_search", "read_page"],
          link: "",
        },
        {
          title: "Daily Planner",
          kind: "Android",
          desc: "A commitment tracker with alarms, notifications, completion tracking, and one to two months of progress analytics.",
          stack: ["Android", "Notifications", "Analytics"],
          link: "",
        },
      ];

      const SKILLS = {
        Languages: ["Python", "TypeScript", "JavaScript", "Java", "Dart"],
        "Web & mobile": ["React", "Next.js", "Flutter", "Android"],
        "Backend & data": ["Node.js", "Express", "Spring Boot", "MongoDB"],
        AI: ["LangChain", "LangGraph", "Tool-calling agents", "Local models"],
      };

      /* Fill in any you want visible. Empty ones are hidden. */
      const CONTACT = {
        email: "asherchala123@gmail.com",
        github: "https://github.com/ras7961",
        linkedin: "https://www.linkedin.com/in/aser-chala-154999280",
      };
      /* ============================================================ */

      function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
      }

      /* projects */
      const grid = document.getElementById("projects");
      PROJECTS.forEach((p) => {
        const c = el("article", "card");
        c.appendChild(el("span", "kind", p.kind));
        c.appendChild(el("h3", "", p.title));
        c.appendChild(el("p", "", p.desc));
        const tags = el("ul", "tags");
        p.stack.forEach((t) => tags.appendChild(el("li", "", t)));
        c.appendChild(tags);
        if (p.link) {
          const a = el("a", "go", "View project â†’");
          a.href = p.link;
          a.target = "_blank";
          a.rel = "noopener";
          c.appendChild(a);
        }
        c.addEventListener("pointermove", (e) => {
          if (e.pointerType === "touch") return;
          const r = c.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          c.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
          c.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        });
        c.addEventListener("pointerleave", () => {
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--ry", "0deg");
        });
        grid.appendChild(c);
      });

      /* skills */
      const skillsBox = document.getElementById("skills");
      Object.keys(SKILLS).forEach((group) => {
        const d = el("div");
        d.appendChild(el("h4", "", group));
        const ul = el("ul", "tags");
        SKILLS[group].forEach((s) => ul.appendChild(el("li", "", s)));
        d.appendChild(ul);
        skillsBox.appendChild(d);
      });

      /* contact */
      const cl = document.getElementById("contactLinks");
      const contactForm = document.getElementById("contactForm");
      if (CONTACT.email && contactForm) {
        contactForm.addEventListener("submit", (event) => {
          event.preventDefault();
          const data = new FormData(contactForm);
          const name = data.get("name").trim();
          const email = data.get("email").trim();
          const message = data.get("message").trim();
          const subject = `Portfolio contact from ${name}`;
          const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
          window.location.href =
            `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        });
      }
      if (CONTACT.email) {
        const emailLink = el("a", "btn ghost", "Email me directly");
        emailLink.href = `mailto:${CONTACT.email}`;
        cl.appendChild(emailLink);
      }
      [
        ["github", "GitHub"],
        ["linkedin", "LinkedIn"],
      ].forEach(([k, label]) => {
        if (!CONTACT[k]) return;
        const a = el("a", "btn ghost", label);
        a.href = CONTACT[k];
        a.target = "_blank";
        a.rel = "noopener";
        cl.appendChild(a);
      });
      if (!cl.children.length)
        cl.appendChild(el("p", "sub", "Contact links are on the way."));

      document.getElementById("year").textContent = new Date().getFullYear();

      /* theme toggle */
      const root = document.documentElement;
      document.getElementById("themeToggle").addEventListener("click", () => {
        const dark = getComputedStyle(root).colorScheme.indexOf("dark") !== -1;
        root.setAttribute("data-theme", dark ? "light" : "dark");
        window.applyColors();
      });
