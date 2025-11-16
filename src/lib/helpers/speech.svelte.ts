export const useSpeechRecognition = ({pauseGrace = 1000}: {pauseGrace?: number} = {}) => {
	let seconds = $state(0);
	let recording = $state(false);
	let transcript = $state('');
	let interimTranscript = $state('');

	let timeout = $state<ReturnType<typeof setTimeout>>();
	let interval = $state<ReturnType<typeof setInterval>>();

	$effect(() => {
		const recognition = new (window.SpeechRecognition ?? window.webkitSpeechRecognition)();
		recognition.lang = 'fr-FR';
		recognition.continuous = true;
		recognition.interimResults = true;
		recognition.maxAlternatives = 1;

		const result = (event: SpeechRecognitionEvent) => {
			interimTranscript = '';
			for (let i = event.resultIndex; i < event.results.length; ++i) {
				const result = event.results[i];

				if (result.isFinal) {
					transcript += result[0].transcript;
				} else {
					console.log('interim result', result[0].transcript);
					interimTranscript += result[0].transcript;
				}
			}
		};

		recognition.addEventListener('result', result);

		$effect(() => {
			if (recording) {
				recognition.start();
			} else {
				recognition.stop();
			}
		});

		return () => {
			recognition.removeEventListener('result', result);
			recognition.stop();
		};
	});

	const start = $derived(() => {
		seconds = 0;
		recording = true;
		transcript = '';
		interimTranscript = '';
		if (timeout) {
			clearTimeout(timeout);
			timeout = undefined;
		}
		if (interval) {
			clearInterval(interval);
			interval = undefined;
		}
		interval = setInterval(() => {
			seconds += 1;
		}, 1000);
	});

	const pause = $derived(() => {
		if (timeout) {
			clearTimeout(timeout);
			timeout = undefined;
		}
		if (interval) {
			clearInterval(interval);
			interval = undefined;
		}
		timeout = setTimeout(() => {
			timeout = undefined;
			recording = false;
		}, pauseGrace);
	});

	$effect(() => {
		return () => {
			if (timeout) {
				clearTimeout(timeout);
				timeout = undefined;
			}
			if (interval) {
				clearInterval(interval);
				interval = undefined;
			}
		};
	});

	return {
		get start() {
			return start;
		},
		get pause() {
			return pause;
		},
		get seconds() {
			return seconds;
		},
		get recording() {
			return recording;
		},
		get transcript() {
			return transcript;
		},
		set transcript(value: string) {
			transcript = value;
		},
		get interimTranscript() {
			return interimTranscript;
		},
		set interimTranscript(value: string) {
			interimTranscript = value;
		},
	};
};
