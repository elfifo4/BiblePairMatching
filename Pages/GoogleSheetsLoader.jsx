// קומפוננט לטעינת נתונים מ-Google Sheets
export const loadGoogleSheetData = async () => {
  const url = 'https://docs.google.com/spreadsheets/d/1aIOcjMgBVOjCD2bnePsM-HSAxjEkbj1SDbo3rU_pgNU/gviz/tq';

  try {
    const response = await fetch(url);
    const text = await response.text();

    // הטקסט מגיע בפורמט: google.visualization.Query.setResponse({...});
    // נוציא את ה-JSON מתוכו
    const jsonString = text.match(/google\.visualization\.Query\.setResponse\((.*)\);/)[1];
    const data = JSON.parse(jsonString);

    return parseSheetToTopics(data);
  } catch (error) {
    console.error('Error loading sheet:', error);
    throw error;
  }
};

const parseSheetToTopics = (data) => {
  const rows = data.table.rows;
  const topics = [];
  let currentTopic = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cells = row.c || [];
    const col0 = cells[0]?.v || '';
    const col1 = cells[1]?.v || '';
    const col2 = cells[2]?.v || '';

    if (col0 === 'נושא') {
      // אם יש נושא קודם, שומרים אותו
      if (currentTopic && currentTopic.pairs.length > 0) {
        topics.push(currentTopic);
      }
      currentTopic = null;
    } else if (col0 === 'תיאור') {
      // נושא חדש
      currentTopic = {
        id: topics.length,
        title: col1,
        source: col2,
        keyLabel: '',
        valueLabel: '',
        pairs: []
      };
    } else if (col0 === 'כותרת' && currentTopic) {
      // כותרות העמודות
      currentTopic.keyLabel = col1;
      currentTopic.valueLabel = col2;
    } else if (col1 && col2 && currentTopic && col0 !== 'הערה') {
      // זוג מפתח-ערך
      currentTopic.pairs.push({
        key: col1,
        value: col2
      });
    }
  }

  // שומרים את הנושא האחרון
  if (currentTopic && currentTopic.pairs.length > 0) {
    topics.push(currentTopic);
  }

  return topics;
};
