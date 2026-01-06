import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle } from 'lucide-react';
import { createPageUrl } from '../utils';
import { loadGoogleSheetData } from '../components/GoogleSheetsLoader';

export default function TopicsMenu() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await loadGoogleSheetData();
      setTopics(data);
    } catch (err) {
      setError('שגיאה בטעינת הנושאים');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-amber-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-amber-800">טוען נושאים...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center" dir="rtl">
        <Card className="p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-center text-lg text-gray-700 mb-4">{error}</p>
          <Button onClick={loadTopics} className="w-full bg-amber-600 hover:bg-amber-700">
            נסה שוב
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-amber-900 mb-2">משחקי התאמת זוגות תנ"כיים</h1>
          <p className="text-lg text-amber-700">בחרו נושא והתחילו לשחק</p>
          <div className="mt-4 text-sm text-amber-600">
            {topics.length} נושאים זמינים
          </div>
        </div>

        <div className="grid gap-4">
          {topics.map((topic, index) => (
            <Card
              key={topic.id}
              onClick={() => window.location.href = createPageUrl(`BiblePairMatching?topicId=${topic.id}`)}
              className="p-5 bg-white/90 backdrop-blur-sm hover:shadow-lg transition-all cursor-pointer hover:scale-[1.02]"
            >
                <div className="flex items-start gap-3">
                  <div className="bg-amber-100 text-amber-800 font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-amber-900 mb-1">{topic.title}</h3>
                    <p className="text-sm text-amber-700">({topic.source})</p>
                    <div className="mt-2 text-sm text-gray-600">
                      {topic.pairs.length} זוגות להתאמה
                    </div>
                  </div>
                </div>
              </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
