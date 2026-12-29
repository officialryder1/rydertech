<!-- The logo assembling itself, with the three demo outcomes popping out of it. Decorative. -->
<div class="mark" aria-hidden="true">
	<svg viewBox="0 0 320 320">
		<g class="rings">
			<circle cx="160" cy="160" r="108" />
			<circle cx="160" cy="160" r="150" />
		</g>
		<rect class="bar" x="70" y="72" width="180" height="36" rx="10" fill="#fff" />
		<rect class="block" x="70" y="122" width="70" height="70" rx="10" fill="#F2B92C" />
		<path class="leg" d="M201 122H250V228H201V186H153V122Z" fill="#fff" />
		<rect class="cut" x="181" y="157" width="29" height="29" rx="5" fill="#12206B" />
		<circle class="dot d1" r="5" fill="#F2B92C" opacity="0">
			<set attributeName="opacity" to="1" begin="1.2s" dur="10.2s" />
			<animateMotion dur="3.4s" begin="1.2s" repeatCount="3" path="M160 10a150 150 0 1 1-.1 0" />
		</circle>
		<circle class="dot d2" r="4" fill="#35C6E8" opacity="0">
			<set attributeName="opacity" to="1" begin="1.6s" dur="7.8s" />
			<animateMotion dur="2.6s" begin="1.6s" repeatCount="3" path="M160 52a108 108 0 1 0 .1 0" />
		</circle>
	</svg>
	<span class="chip c1">Order paid</span>
	<span class="chip c2">Ticket valid</span>
	<span class="chip c3">Result official</span>
</div>

<style>
	.mark {
		position: relative;
		width: 100%;
		max-width: 380px;
		aspect-ratio: 1;
		margin-left: auto;
	}
	svg {
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.rings circle {
		fill: none;
		stroke: #3142a0;
		stroke-width: 1.5;
		stroke-dasharray: 4 8;
		transform-origin: 160px 160px;
		animation: spin 24s linear 1;
	}
	.bar,
	.block,
	.leg,
	.cut {
		animation: assemble 1s cubic-bezier(0.2, 1.3, 0.35, 1) both;
		transform-box: fill-box;
		transform-origin: center;
	}
	.bar {
		--from: translate(0, -140px) rotate(-14deg);
		animation-delay: 0.15s;
	}
	.block {
		--from: translate(-150px, 40px) rotate(-90deg);
		animation-delay: 0.35s;
	}
	.leg {
		--from: translate(150px, 90px) rotate(40deg);
		animation-delay: 0.55s;
	}
	.cut {
		--from: scale(0);
		animation-delay: 1.1s;
	}
	.chip {
		position: absolute;
		padding: 10px 16px;
		border-radius: 999px;
		background: #fff;
		color: #0e1533;
		font-weight: 700;
		font-size: 14px;
		white-space: nowrap;
		box-shadow: 0 12px 30px rgb(0 0 0 / 0.3);
		animation:
			pop 0.5s cubic-bezier(0.2, 1.5, 0.4, 1) both,
			bob 3s ease-in-out 4;
	}
	.c1 {
		top: 8%;
		right: -2%;
		background: #f2b92c;
		animation-delay: 1.3s, 1.8s;
	}
	.c2 {
		bottom: 20%;
		left: -6%;
		animation-delay: 1.55s, 2.05s;
	}
	.c3 {
		bottom: 4%;
		right: 6%;
		animation-delay: 1.8s, 2.3s;
	}
	@keyframes assemble {
		from {
			transform: var(--from);
			opacity: 0;
		}
	}
	@keyframes pop {
		from {
			scale: 0;
			opacity: 0;
		}
	}
	@keyframes bob {
		50% {
			translate: 0 -10px;
		}
	}
	@keyframes spin {
		to {
			rotate: 90deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.mark * {
			animation: none !important;
		}
		.dot {
			display: none;
		}
	}
</style>
