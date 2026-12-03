import { fireEvent, render, screen } from '@testing-library/react';
import { KnowledgeCheck } from '../KnowledgeCheck';
import type { KnowledgeCheckItem } from '@/src/data/learningPaths';

const SAMPLE_CHECK: KnowledgeCheckItem = {
  question: 'What does Diffie-Hellman accomplish directly between Alice and Bob?',
  options: [
    'Key exchange: both parties derive an identical shared secret over a public channel.',
    'Digital signature: Bob proves his identity to Alice.',
    'Bulk encryption of gigabyte files.',
  ],
  correctIndex: 0,
  feedback: [
    'Correct: Diffie-Hellman is strictly a key-agreement primitive.',
    'Diffie-Hellman alone provides no identity authentication.',
    'Diffie-Hellman does not encrypt arbitrary bulk data directly.',
  ],
};

describe('KnowledgeCheck (ARJ-20)', () => {
  it('renders semantic fieldset/legend and radio options', () => {
    render(<KnowledgeCheck check={SAMPLE_CHECK} stepSlug="diffie-hellman" />);

    expect(screen.getByRole('group')).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /check answer/i })).toBeDisabled();
  });

  it('shows explanatory feedback for wrong answers without calling onComplete, then allows Try Again', () => {
    const onComplete = jest.fn();
    render(
      <KnowledgeCheck check={SAMPLE_CHECK} stepSlug="diffie-hellman" onComplete={onComplete} />
    );

    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[1]);
    const submit = screen.getByRole('button', { name: /check answer/i });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);

    expect(
      screen.getByText('Diffie-Hellman alone provides no identity authentication.')
    ).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    const tryAgain = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(tryAgain);
    expect(
      screen.queryByText('Diffie-Hellman alone provides no identity authentication.')
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /check answer/i })).toBeDisabled();
  });

  it('shows explanatory feedback for the right answer, calls onComplete, and makes zero network requests', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    const onComplete = jest.fn();
    render(
      <KnowledgeCheck
        check={SAMPLE_CHECK}
        stepSlug="diffie-hellman"
        isAlreadyCompleted={false}
        onComplete={onComplete}
      />
    );

    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[0]);
    fireEvent.click(screen.getByRole('button', { name: /check answer/i }));

    expect(
      screen.getByText('Correct: Diffie-Hellman is strictly a key-agreement primitive.')
    ).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
