export const formatDuration = (seconds: number) => {
	if (seconds < 0) {
		seconds = 0;
	}
	const minutes = Math.floor(seconds / 60);
	const remainingSeconds = Math.floor(seconds % 60);
	const formattedMinutes = minutes.toString().padStart(2, '0');
	const formattedSeconds = remainingSeconds.toString().padStart(2, '0');

	return `${formattedMinutes}:${formattedSeconds}`;
};
