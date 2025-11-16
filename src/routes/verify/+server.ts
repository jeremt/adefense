import {error, json} from '@sveltejs/kit';
import {OpenAIClient} from '@langchain/openai';
import adaverse from '$lib/projects/adaverse.json';
import type {Skill} from '../skill';

export const POST = async ({request}) => {
	const {transcript, apiKey} = await request.json();
	if (!transcript || !apiKey) {
		throw error(400, `apiKey and transcript are required`);
	}
	const response = await new OpenAIClient({apiKey}).chat.completions.create({
		model: 'gpt-4.1-nano',
		messages: [
			{
				role: 'system',
				content: `
Tu es un assistant chargé de vérifier à partir d'un échange (sous forme de transcript audio) entre un encadrant et un ou plusieurs apprenants
si les apprenantes ont validées les compétences requises par le projet.

Les compétences sont groupées par thématiques.

Pour chaque compétence, assigne un statut parmis les choix suivants :
- indéterminé
- non acquis
- en cours d'aquision
- aquis

Attention, si tu n'es pas sûr, utilise toujours indéterminé comme choix par défault.
                `,
			},
			{
				role: 'user',
				content: `Génère la liste des compétences en leur assignant leur statut à partir de la liste de compétences suivante :
\`\`\`json
${JSON.stringify(adaverse.skills)}
\`\`\`

Et du transcript suivant : ${transcript}
`,
			},
		],
		response_format: {
			type: 'json_schema',
			json_schema: {
				name: 'result',
				schema: {
					type: 'object',
					properties: {
						skills: {
							type: 'array',
							items: {
								type: 'object',
								properties: {
									theme: {type: 'string'},
									description: {type: 'string'},
									status: {enum: ['indéterminé', 'non acquis', "en cours d'acquisition", 'acquis']},
								},
								required: ['title', 'description', 'status'],
								additionalProperties: false,
							},
						},
					},
					required: ['skills'],
					additionalProperties: false,
				},
			},
		},
	});

	const {skills} = JSON.parse(response.choices[0].message.content ?? '{}') as {
		skills: Skill[];
	};
	return json({skills});
};
