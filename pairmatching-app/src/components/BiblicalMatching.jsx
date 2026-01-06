import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, RotateCcw, Trophy, ArrowRight, Loader2 } from 'lucide-react';
import { createPageUrl } from '../utils';
import { loadGoogleSheetData } from '../components/GoogleSheetsLoader';

export default function BiblePairMatching() {
  const navigate = useNavigate();
  const [topicData, setTopicData] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [ages, setAges] = useState([]);
  const [matches, setMatches] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopic();
  }, []);

  const loadTopic = async () => {
    try {
      setLoading(true);
      const urlParams = new URLSearchParams(window.location.search);
      const topicId = parseInt(urlParams.get('topicId'));

      const topics = await loadGoogleSheetData();
      const topic = topics.find(t => t.id === topicId);

      if (!topic) {
        navigate(createPageUrl('TopicsMenu'));
        return;
      }

      setTopicData(topic);
      initializeGame(topic);
    } catch (error) {
      console.error('Error loading topic:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeGame = (topic) => {
    if (!topic) return;

    const charArray = topic.pairs.map((pair, index) => ({
      id: `char-${index}`,
      name: pair.key,
      correctAge: pair.value
    }));

    const ageArray = topic.pairs.map((pair, index) => ({
      id: `age-${index}`,
      value: pair.value
    }));

    const shuffledChars = [...charArray].sort(() => Math.random() - 0.5);
    const shuffledAges = [...ageArray].sort(() => Math.random() - 0.5);

    setCharacters(shuffledChars);
    setAges(shuffledAges);
    setMatches({});
    setShowResults(false);
    setScore(0);
  };

  const onDragStart = (start) => {
    // הוספת z-index גבוה לאלמנט שנגרר
    const draggingElement = document.querySelector(`[data-rbd-draggable-id="${start.draggableId}"]`);
    if (draggingElement) {
      draggingElement.style.zIndex = '1000';
    }
  };

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // איפוס z-index
    const draggingElement = document.querySelector(`[data-rbd-draggable-id="${draggableId}"]`);
    if (draggingElement) {
      draggingElement.style.zIndex = '';
    }

    if (!destination) return;

    // אם גררו דמות לאזור הגילאים
    if (source.droppableId === 'characters' && destination.droppableId.startsWith('age-')) {
      const character = characters.find(c => c.id === draggableId);
      const targetAgeId = destination.droppableId;
      const targetAge = ages.find(a => a.id === targetAgeId);

      if (character && targetAge) {
        setMatches(prev => ({
          ...prev,
          [character.id]: targetAge.value
        }));
      }
    }
  };

  const checkResults = () => {
    let correctCount = 0;
    characters.forEach(char => {
      if (matches[char.id] === char.correctAge) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setShowResults(true);
  };

  const isCorrectMatch = (charId) => {
    const character = characters.find(c => c.id === charId);
    return character && matches[charId] === character.correctAge;
  };

  const isIncorrectMatch = (charId) => {
    return matches[charId] !== undefined && !isCorrectMatch(charId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-amber-800">טוען משחק...</p>
        </div>
      </div>
    );
  }

  if (!topicData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('TopicsMenu'))}
            className="flex items-center gap-2"
          >
            <ArrowRight className="w-4 h-4" />
            חזרה לתפריט
          </Button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-amber-900 mb-2">{topicData.title}</h1>
          <p className="text-lg text-amber-700">({topicData.source})</p>
          <p className="text-md text-amber-600 mt-2">גרור כל {topicData.keyLabel} ל{topicData.valueLabel} המתאים</p>
        </div>

        {showResults && (
          <Card className="p-6 mb-6 bg-white/90 backdrop-blur-sm border-2 border-amber-300">
            <div className="flex items-center justify-center gap-4">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <div className="text-2xl font-bold text-amber-900">
                ציון: {score} מתוך {characters.length}
              </div>
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
          </Card>
        )}

        <DragDropContext onDragEnd={onDragEnd} onDragStart={onDragStart}>
          <div className="grid grid-cols-2 gap-4 mb-8">
            {/* עמודת ערכים - סטטית (ימין) */}
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-amber-800 mb-4 text-center">{topicData.valueLabel}</h2>
              <div className="space-y-3">
                {ages.map((age) => {
                  const matchedChars = characters.filter(c => matches[c.id] === age.value);

                  return (
                    <Droppable key={age.id} droppableId={age.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                        >
                          <Card
                            className={`
                              p-3 md:p-4 text-center font-bold text-base md:text-lg h-[70px] md:h-[80px] flex flex-col justify-center
                              transition-all
                              ${snapshot.isDraggingOver ? 'bg-yellow-200 border-2 border-yellow-500 scale-105' : 'bg-gradient-to-br from-amber-100 to-amber-200'}
                              ${matchedChars.length > 0 ? 'border-2 border-amber-500' : ''}
                            `}
                          >
                            <div className="text-xl md:text-2xl text-amber-900 mb-1">{age.value}</div>
                            {matchedChars.length > 0 && (
                              <div className="space-y-1">
                                {matchedChars.map(char => (
                                  <div
                                    key={char.id}
                                    className={`
                                      text-xs md:text-sm px-2 py-1 rounded
                                      ${showResults && isCorrectMatch(char.id) ? 'bg-green-200 text-green-800' : ''}
                                      ${showResults && isIncorrectMatch(char.id) ? 'bg-red-200 text-red-800' : ''}
                                      ${!showResults ? 'bg-blue-200 text-blue-800' : ''}
                                    `}
                                  >
                                    {char.name}
                                  </div>
                                ))}
                              </div>
                            )}
                          </Card>
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  );
                })}
              </div>
            </div>

            {/* עמודת מפתחות - ניתנת לגרירה (שמאל) */}
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-amber-800 mb-4 text-center">{topicData.keyLabel}</h2>
              <Droppable droppableId="characters">
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="space-y-3 min-h-[300px] md:min-h-[400px]"
                  >
                    {characters.map((char, index) => {
                      const isMatched = matches[char.id] !== undefined;
                      const isCorrect = isCorrectMatch(char.id);
                      const isIncorrect = isIncorrectMatch(char.id);

                      return (
                        <Draggable
                          key={char.id}
                          draggableId={char.id}
                          index={index}
                          isDragDisabled={showResults}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`
                                relative
                                ${snapshot.isDragging ? 'z-[1000]' : ''}
                              `}
                            >
                              <Card
                                className={`
                                  p-3 md:p-4 text-center font-bold text-base md:text-lg h-[70px] md:h-[80px] flex flex-col justify-center
                                  transition-all cursor-move
                                  ${snapshot.isDragging ? 'shadow-2xl scale-105 rotate-2' : 'shadow-md hover:shadow-lg'}
                                  ${isMatched && !showResults ? 'opacity-50' : ''}
                                  ${showResults && isCorrect ? 'bg-green-100 border-2 border-green-500' : ''}
                                  ${showResults && isIncorrect ? 'bg-red-100 border-2 border-red-500' : ''}
                                  ${!isMatched && !showResults ? 'bg-gradient-to-br from-blue-100 to-blue-200 hover:from-blue-200 hover:to-blue-300' : ''}
                                `}
                              >
                                <div className="flex items-center justify-center gap-1 md:gap-2">
                                  {showResults && isCorrect && <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-600" />}
                                  {showResults && isIncorrect && <XCircle className="w-4 h-4 md:w-5 md:h-5 text-red-600" />}
                                  <span className="text-amber-900">{char.name}</span>
                                </div>
                                {showResults && (
                                  <div className="text-xs md:text-sm mt-1 text-gray-600">
                                    {char.correctAge}
                                  </div>
                                )}
                              </Card>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          </div>
        </DragDropContext>

        <div className="flex justify-center gap-4">
          {!showResults ? (
            <Button
              onClick={checkResults}
              size="lg"
              className="bg-amber-600 hover:bg-amber-700 text-white px-8"
              disabled={Object.keys(matches).length === 0}
            >
              בדוק תשובות
            </Button>
          ) : (
            <Button
              onClick={() => initializeGame(topicData)}
              size="lg"
              className="bg-green-600 hover:bg-green-700 text-white px-8"
            >
              <RotateCcw className="w-5 h-5 ml-2" />
              משחק חדש
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
