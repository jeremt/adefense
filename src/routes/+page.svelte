<script lang="ts">
	import {formatDuration} from '$lib/helpers/formatDuration';
	import {useSpeechRecognition} from '$lib/helpers/speech.svelte';
	import adaverse from '$lib/projects/adaverse.json';
	import type {Skill} from './skill';

	const speechRecognition = useSpeechRecognition();
	const useFake = false; // useful to try with hardcoded transcript
	const fakeTranscript =
		"bonjour alors on va commencer le point sur votre projet adaverse euh aujourd’hui j’aimerais surtout vérifier où vous en êtes sur la base de données et les routes next js parce que la semaine dernière vous aviez encore quelques soucis donc est-ce que vous pouvez m’expliquer ce que vous avez réussi à faire depuis oui alors du coup on a repris le schéma de la base parce que on avait oublié une relation entre les users et les items et après on a régénéré le truc enfin le schema prisma et ça a fonctionné même si on a dû supprimer le dossier node modules parce que on avait une erreur chelou enfin voilà après ça la migration est passée et on a bien créé la bdd donc maintenant elle existe en local et on peut la voir dans prisma studio donc ça c’est bon euh ensuite on a aussi ajouté des fausses données pour tester les relations et on peut les modifier directement dans prisma studio sans problème on voit bien les foreign keys et tout oui d’accord et est-ce que vous comprenez bien comment l’ORM fonctionne donc prisma en l'occurrence parce que la dernière fois vous m’aviez dit que vous utilisiez surtout les requêtes brutes dans vos autres projets oui là ça va mieux en fait ce qui nous a aidé c’est de comprendre que prisma génère des fonctions pour accéder aux tables et qu’on n’a pas besoin d’écrire les requêtes nous-mêmes et euh on a compris aussi que l’ORM ça simplifie les choses mais parfois on se retrouve bloqué genre pour certaines jointures où on savait pas trop quoi mettre dans include mais après la doc nous a aidés mais bon c’est pas encore parfait on hésite encore parfois donc oui je pense qu’on a compris le principe mais on n’est pas encore totalement à l’aise hum ok et est-ce que vous avez réussi à implémenter l’ORM dans votre back next js oui du coup dans les routes api on a mis le client prisma et ça fonctionne on a fait un CRUD complet sur nos items enfin bon il y a encore un bug sur le update parce que je sais pas pourquoi ça renvoie une erreur quand la description est vide mais sinon pour create read delete ça marche vraiment bien oui j’ai vérifié avec postman euh et le serveur renvoie bien les bonnes données ah super alors maintenant euh au niveau des routes api vous arrivez à les créer sans trop de difficulté oui ça va maintenant qu’on a compris comment fonctionne app/api et les fichiers route.ts on arrive à créer des endpoints même si parfois on oublie le request.json et ça plante mais bon ça c’est de notre faute euh pour les forms actions c’est encore un peu flou on les a utilisés mais c’était plutôt en recopiant un exemple donc je pense qu’on n’a pas vraiment compris le truc à fond d’accord et côté front vous en êtes où alors oui on a commencé les pages donc la page d’accueil et une page item et on a utilisé une route dynamique app slash item slash bracket id bracket slash page.tsx ça marche on récupère l’id avec params et on fetch l’API avec fetch dans un useEffect sauf qu’on nous a dit que c’était pas forcément la bonne manière vu que c’est un composant serveur mais bon ça fonctionnait quand même après on a essayé de le faire côté serveur avec les server components et là ça marchait sans useEffect et on a compris que use client était obligatoire quand on veut utiliser useState et useEffect donc ça maintenant c’est clair euh pour Link ça va aussi on a réussi à naviguer entre les pages mais on a eu un moment où le lien ne marchait pas et on avait oublié de mettre href entre guillemets voilà mais maintenant c’est bon oui et vous comprenez la différence entre une route statique et dynamique oui normalement oui une statique elle est dans un dossier classique genre app slash dashboard et une dynamique elle est entre crochets et le paramètre dépend de l’url et on récupère avec params bon après on confond encore parfois les pages server et les pages client mais on s’y fait petit à petit euh voilà hum très bien est-ce que vous avez encore des difficultés particulières ou quelque chose qui vous bloque pour la suite du projet euh surtout comprendre quand il faut faire une action côté client ou côté serveur et aussi comment organiser nos composants parce qu’on importe parfois un composant client dans une page serveur et ça crée des erreurs donc voilà ça c’est le truc qu’on doit encore travailler mais sinon on avance plutôt bien je pense ok bon parfait continuez comme ça on fera un autre point bientôt pour vérifier la suite.";

	const skills = $derived(Object.groupBy(adaverse.skills, skill => skill.theme));
	let skillsWithAI = $state<Skill[]>();
	let processingWithAI = $state(false);

	const verifyWithAI = async () => {
		let apiKey = localStorage.getItem('ADEFENSE_OPENAI_API_KEY');
		if (!apiKey) {
			apiKey = prompt('Votre clé OpenAI svp (elle sera uniquement stocké localement sur votre ordinateur)');
		}
		if (apiKey) {
			processingWithAI = true;
			const res = await fetch('/verify', {
				method: 'POST',
				body: JSON.stringify({
					apiKey,
					transcript: useFake ? fakeTranscript : speechRecognition.transcript + speechRecognition.interimTranscript,
				}),
			});
			const data = await res.json();
			skillsWithAI = data.skills;
			console.log(data);
			processingWithAI = false;
			localStorage.setItem('ADEFENSE_OPENAI_API_KEY', apiKey);
		}
	};
</script>

<header class="flex items-center gap-4 p-4 pb-0">
	<h1 class="mr-auto text-xl! font-bold">Assistant de soutenance</h1>
	<button class="btn" disabled={processingWithAI} onclick={verifyWithAI}>{processingWithAI ? '🤔 Réflexion en cours' : "✨ Vérifier avec l'IA"}</button>
	{#if speechRecognition.recording}
		<button class="btn" onclick={() => speechRecognition.pause()}>⏸️ Mettre en pause ({formatDuration(speechRecognition.seconds)})</button>
	{:else}
		<button class="btn" onclick={() => speechRecognition.start()}>▶️ Démarrer l'enregistrement</button>
	{/if}
</header>

<div class="flex grow gap-4 p-4">
	<div class="grow basis-0 bg-red-100 p-4">
		<h2>Transcript</h2>
		<pre class="w-full text-sm whitespace-pre-line">{useFake ? fakeTranscript : speechRecognition.transcript + speechRecognition.interimTranscript}</pre>
	</div>
	<div class="flex grow basis-0 flex-col bg-red-100 p-4">
		<h2>Compétences</h2>
		{#each Object.entries(skills) as [theme, items]}
			<h3>{theme}</h3>
			{#each items as item}
				<div><strong>[{skillsWithAI?.find(skill => item.description === skill.description)?.status ?? 'indéterminé'}]</strong> {item.description}</div>
			{/each}
		{/each}
	</div>
</div>
