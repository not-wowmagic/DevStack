import { useState, useMemo, useEffect } from 'react';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import LessonPanel from './components/LessonPanel';
import CodeSandbox from './components/CodeSandbox';
import { languages, loadLessons } from '@/data/index';
import type { LanguageId, Lesson } from '@/data/schema';
import { filterLessons } from '@/lib/lessonUtils';

function App() {
    const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>('python');
    const [activeLessonId, setActiveLessonId] = useState<string>('intro');
    const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [lessons, setLessons] = useState<Lesson[]>([]);

    // Lazy per-language load (T20). On switch the handler resets to 'intro'
    // optimistically (every track starts there today); this effect corrects
    // to the loaded track's first lesson if that id is absent (PR3 routing
    // will own this properly).
    useEffect(() => {
        let live = true;
        loadLessons(selectedLanguage)
            .then(loaded => {
                if (!live) return;
                setLessons(loaded);
                setActiveLessonId(prev =>
                    loaded.some(l => l.id === prev) ? prev : (loaded[0]?.id ?? 'intro'),
                );
            })
            .catch(() => {
                if (live) setLessons([]);
            });
        return () => {
            live = false;
        };
    }, [selectedLanguage]);

    const filteredLessons = useMemo(
        () => filterLessons(lessons, searchQuery),
        [lessons, searchQuery],
    );

    const activeLessonIndex = useMemo(
        () => lessons.findIndex(l => l.id === activeLessonId),
        [lessons, activeLessonId],
    );

    const activeLesson = lessons[activeLessonIndex] ?? null;

    const selectedLangMeta = languages.find(l => l.id === selectedLanguage);

    const handleLanguageChange = (langId: LanguageId) => {
        setSelectedLanguage(langId);
        // Clear synchronously so the loading window never renders the
        // previous track under the new language (sol-loop PR2 S1).
        setLessons([]);
        setActiveLessonId('intro');
        setCompletedLessons(new Set());
        setSearchQuery('');
    };

    const handleSelectLesson = (id: string) => {
        setActiveLessonId(id);
    };

    const handleNext = () => {
        if (activeLessonIndex < lessons.length - 1) {
            setCompletedLessons(prev => new Set(prev).add(activeLessonId));
            setActiveLessonId(lessons[activeLessonIndex + 1].id);
        }
    };

    const handlePrev = () => {
        if (activeLessonIndex > 0) {
            setActiveLessonId(lessons[activeLessonIndex - 1].id);
        }
    };

    return (
        <div className="app-root">
            <TopNav
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                languages={languages}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <div className="app-body">
                <Sidebar
                    lessons={filteredLessons}
                    activeLesson={activeLessonId}
                    onSelectLesson={handleSelectLesson}
                    language={selectedLanguage}
                    completedLessons={completedLessons}
                />

                <main className="main-view" role="main">
                    <LessonPanel
                        lesson={activeLesson}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        hasNext={activeLessonIndex < lessons.length - 1}
                        hasPrev={activeLessonIndex > 0}
                    />

                    <CodeSandbox
                        key={`${selectedLanguage}-${activeLessonId}`}
                        starterCode={activeLesson?.content?.starterCode ?? '// Start coding here\n'}
                        language={selectedLangMeta?.monacoLang ?? 'javascript'}
                        lessonId={`${selectedLanguage}-${activeLessonId}`}
                    />
                </main>
            </div>
        </div>
    );
}

export default App;
