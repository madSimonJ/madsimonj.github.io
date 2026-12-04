import { Routes, Route, useParams } from 'react-router';
import { Layout } from './components/Layout';
import { Home, MarkdownPage, Contact, Talks, TalkDetail, Podcasts, Upcoming, NotFound } from './pages/Pages';
import { Blog, BlogPost } from './pages/Blog';
import './styles/global.css';

function TalkRoute() {
  const { slug = '' } = useParams();
  return <TalkDetail slug={slug} />;
}

function PostRoute() {
  const { folder = '', slug = '' } = useParams();
  return <BlogPost postKey={`${folder}/${slug}`} />;
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<MarkdownPage slug="about" path="/about" />} />
        <Route path="/talks" element={<Talks />} />
        <Route path="/talks/:slug" element={<TalkRoute />} />
        <Route path="/podcasts" element={<Podcasts />} />
        <Route path="/upcoming" element={<Upcoming />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:folder/:slug" element={<PostRoute />} />
        <Route path="/book" element={<MarkdownPage slug="book" path="/book" />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
