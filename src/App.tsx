/**
 * Top-level router. There are exactly three views, picked from game state:
 *
 *   no game        -> Landing
 *   status playing -> Game
 *   status over    -> Game Over
 *
 * State lives in two hooks (useGame, useLeaderboard); App just connects them
 * to the screens.
 */

import { useGame } from './hooks/useGame';
import { useLeaderboard } from './hooks/useLeaderboard';
import { LandingScreen } from './components/screens/LandingScreen';
import { GameScreen } from './components/screens/GameScreen';
import { GameOverScreen } from './components/screens/GameOverScreen';

export default function App() {
  const { state, newGame, bet, quit } = useGame();
  const leaderboard = useLeaderboard();

  const confirmQuit = () => {
    if (window.confirm('Exit this game? The run and its score will be lost.')) quit();
  };

  if (!state) {
    return <LandingScreen scores={leaderboard.scores} onNewGame={newGame} />;
  }

  if (state.status === 'over') {
    return (
      <GameOverScreen state={state} leaderboard={leaderboard} onPlayAgain={newGame} onHome={quit} />
    );
  }

  return <GameScreen state={state} onBet={bet} onQuit={confirmQuit} />;
}
