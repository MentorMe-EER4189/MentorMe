export default function Home() {
	return (
		<main
			style={{
				minHeight: "100vh",
				background: "#f7f9fc",
				color: "#172033",
				fontFamily: "Arial, Helvetica, sans-serif",
			}}
		>
			<nav
				style={{
					maxWidth: 1180,
					margin: "0 auto",
					padding: "26px 28px",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 21 }}>
					<span style={{ color: "#6875f5", fontSize: 28 }}>✦</span>
					mentor<span style={{ color: "#6875f5" }}>me</span>
				</div>
				<a href="#start" style={{ color: "#4e5ac8", textDecoration: "none", fontWeight: 600 }}>
					Get started →
				</a>
			</nav>

			<section
				id="start"
				style={{
					maxWidth: 1180,
					margin: "0 auto",
					padding: "72px 28px 100px",
					display: "grid",
					gridTemplateColumns: "minmax(0, 1.05fr) minmax(320px, .95fr)",
					gap: 70,
					alignItems: "center",
				}}
			>
				<div>
					<p style={{ color: "#6875f5", fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", fontSize: 13 }}>
						Your next chapter starts here
					</p>
					<h1 style={{ fontSize: "clamp(44px, 6vw, 76px)", lineHeight: 1.04, letterSpacing: -3, margin: "18px 0 24px", maxWidth: 650 }}>
						Grow with the right <span style={{ color: "#6875f5" }}>guidance.</span>
					</h1>
					<p style={{ color: "#647087", fontSize: 19, lineHeight: 1.65, maxWidth: 540, marginBottom: 34 }}>
						Meet mentors who have been where you want to go. Build confidence, learn with purpose, and turn your goals into progress.
					</p>
					<div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
						<a href="#join" style={{ background: "#6875f5", color: "white", borderRadius: 12, padding: "16px 23px", textDecoration: "none", fontWeight: 700, boxShadow: "0 12px 24px rgba(104,117,245,.25)" }}>
							Find your mentor
						</a>
						<a href="#how" style={{ color: "#303b55", textDecoration: "none", fontWeight: 700, padding: "16px 10px" }}>
							See how it works →
						</a>
					</div>
				</div>

				<div style={{ position: "relative", minHeight: 420 }}>
					<div style={{ position: "absolute", inset: "30px 0 0 35px", background: "#e4e8ff", borderRadius: "36px 36px 120px 36px", transform: "rotate(-5deg)" }} />
					<div style={{ position: "absolute", inset: "0 25px 35px 0", background: "#fff", border: "1px solid #e8ebf3", borderRadius: 28, padding: 28, boxShadow: "0 24px 60px rgba(40,52,95,.12)" }}>
						<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 35 }}>
							<span style={{ color: "#8992a6", fontSize: 13 }}>MENTOR MATCH</span>
							<span style={{ color: "#6875f5", fontSize: 24 }}>•••</span>
						</div>
						<div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 27 }}>
							<div style={{ width: 72, height: 72, borderRadius: "50%", background: "#ffd9c8", display: "grid", placeItems: "center", fontSize: 35 }}>👩🏽‍💻</div>
							<div><h2 style={{ margin: 0, fontSize: 22 }}>Alex Morgan</h2><p style={{ margin: "7px 0 0", color: "#798398" }}>Product &amp; career mentor</p></div>
						</div>
						<p style={{ lineHeight: 1.6, color: "#667188", marginBottom: 28 }}>“The best investment you can make is in yourself.”</p>
						<div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
							{['Career growth', 'Leadership', 'Product'].map((tag) => <span key={tag} style={{ background: "#f0f2ff", color: "#5964c9", borderRadius: 20, padding: "8px 12px", fontSize: 12, fontWeight: 700 }}>{tag}</span>)}
						</div>
					</div>
				</div>
			</section>

			<section id="how" style={{ background: "#fff", textAlign: "center", padding: "68px 28px" }}>
				<p style={{ color: "#6875f5", fontWeight: 700, margin: 0 }}>ONE STEP AT A TIME</p>
				<h2 style={{ fontSize: 34, margin: "12px 0 40px" }}>A simpler way to move forward</h2>
				<div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28 }}>
					{[['01', 'Share your goals', 'Tell us where you want to grow.'], ['02', 'Meet your match', 'Connect with someone who gets it.'], ['03', 'Make it happen', 'Take meaningful steps together.']].map(([number, title, text]) => <div key={number} style={{ textAlign: "left", padding: 24 }}><div style={{ color: "#6875f5", fontWeight: 800, fontSize: 14 }}>{number}</div><h3 style={{ margin: "15px 0 8px", fontSize: 20 }}>{title}</h3><p style={{ color: "#778196", lineHeight: 1.5, margin: 0 }}>{text}</p></div>)}
				</div>
			</section>
		</main>
	);
}
