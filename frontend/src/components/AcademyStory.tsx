import story from "../content/story.json";
export default function AcademyStory() {
  return (
    <section className="academy-story" aria-labelledby="purpose-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Why we created Brainery</span>
          <h2 id="purpose-heading">
            More room to think.
            <br />
            <em>More possibilities to discover.</em>
          </h2>
        </div>
      </div>
      <p className="story-introduction">{story.introduction}</p>
      <div className="story-chapters">
        {story.chapters.map((chapter) => (
          <article key={chapter.title}>
            <h3>{chapter.title}</h3>
            <p>{chapter.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
