import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ArtifactMetadataDrawer } from '../../src/components/museum/workbench/ArtifactMetadataDrawer';
import { MuseumHUD } from '../../src/components/museum/hud/MuseumHUD';
import { WorkbenchPanel } from '../../src/components/museum/workbench/WorkbenchPanel';
import { AudioSystem } from '../../src/components/museum/AudioSystem';
import { ApiStatusDot } from '../../src/components/museum/hud/ApiStatusDot';
import { MUSEUM_EXHIBITS, MUSEUM_STATUES } from '../../src/components/museum/museumData';
import { StatueCuratorialDrawer } from '../../src/components/museum/workbench/StatueCuratorialDrawer';
import { MuseumCanvas } from '../../src/components/museum/MuseumCanvas';

// Mock ThreeMuseumScene to prevent WebGL canvas initialization during unit tests
jest.mock('../../src/components/museum/ThreeMuseumScene', () => {
  return function DummyThreeMuseumScene() {
    return <div data-testid="mock-three-scene" />;
  };
});

describe('Accessibility (A11y) Unit Tests', () => {
  const sampleExhibit = MUSEUM_EXHIBITS[0];

  it('renders ArtifactMetadataDrawer with accessible dialog role, aria-label, and focus styles', () => {
    const handleClose = jest.fn();
    render(<ArtifactMetadataDrawer exhibit={sampleExhibit} onClose={handleClose} />);

    const dialog = screen.getByRole('dialog', { name: `Artifact details for ${sampleExhibit.name}` });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const exitBtn = screen.getByRole('button', { name: /exit macro close-up view/i });
    expect(exitBtn).toBeInTheDocument();
    expect(exitBtn.className).toContain('focus-visible:ring-2');

    const closeButton = screen.getByRole('button', { name: /close artifact details/i });
    expect(closeButton).toBeInTheDocument();

    fireEvent.click(closeButton);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Verify pressing Escape key triggers onClose
    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });

  it('renders MuseumHUD top navigation with aria-current="page" on active item and focus-visible styles', () => {
    render(
      <MuseumHUD
        currentView="wing-classical"
        onSelectRoom={jest.fn()}
        onReturnToFoyer={jest.fn()}
      />
    );

    const lobbyNavBtn = screen.getByRole('button', { name: /^lobby$/i });
    const classicalWingBtn = screen.getByRole('button', { name: /classical wing/i });
    const historicalWingBtn = screen.getByRole('button', { name: /historical wing/i });

    expect(lobbyNavBtn).not.toHaveAttribute('aria-current');
    expect(classicalWingBtn).toHaveAttribute('aria-current', 'page');
    expect(historicalWingBtn).not.toHaveAttribute('aria-current');

    expect(lobbyNavBtn.className).toContain('focus-visible:ring-2');
    expect(classicalWingBtn.className).toContain('focus-visible:ring-2');

    // Return to lobby button should also have focus indicator
    const returnToLobbyBtn = screen.getByRole('button', { name: /lobby entrance/i });
    expect(returnToLobbyBtn.className).toContain('focus-visible:ring-2');
  });

  it('renders MuseumHUD 2D Map toggle, modal dialog role, aria-modal, and supports Escape key dismissal and M keyboard shortcut toggle', () => {
    render(
      <MuseumHUD
        currentView="atrium"
        onSelectRoom={jest.fn()}
        onReturnToFoyer={jest.fn()}
      />
    );

    const toggleMapButton = screen.getByRole('button', { name: /toggle 2d museum floorplan map/i });
    expect(toggleMapButton).toBeInTheDocument();
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'false');

    // Click toggle to open map
    fireEvent.click(toggleMapButton);
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'true');

    // Verify map dialog accessibility attributes
    const dialog = screen.getByRole('dialog', { name: /interactive museum floorplan map/i });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    // Verify map close button accessible name and focus visible style
    const closeMapButton = screen.getByRole('button', { name: /close museum floorplan map/i });
    expect(closeMapButton).toBeInTheDocument();
    expect(closeMapButton.className).toContain('focus-visible:ring-2');

    const closeMapTextBtn = screen.getByRole('button', { name: /^close map$/i });
    expect(closeMapTextBtn).toBeInTheDocument();
    expect(closeMapTextBtn.className).toContain('focus-visible:ring-2');

    // Verify pressing Escape key closes the map modal
    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: /interactive museum floorplan map/i })).not.toBeInTheDocument();

    // Verify pressing 'm' key opens the map modal
    fireEvent.keyDown(window, { key: 'm', code: 'KeyM' });
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: /interactive museum floorplan map/i })).toBeInTheDocument();

    // Verify pressing 'M' key closes the map modal
    fireEvent.keyDown(window, { key: 'M', code: 'KeyM' });
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: /interactive museum floorplan map/i })).not.toBeInTheDocument();

    // Verify pressing 'm' when focused inside an input element does not open the map modal
    const inputEl = document.createElement('input');
    document.body.appendChild(inputEl);
    inputEl.focus();

    fireEvent.keyDown(inputEl, { key: 'm', code: 'KeyM' });
    expect(toggleMapButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: /interactive museum floorplan map/i })).not.toBeInTheDocument();

    document.body.removeChild(inputEl);
  });

  it('sets pointer-events="none" on active 2D floorplan highlight rings so adjacent exhibits stay clickable', () => {
    render(
      <MuseumHUD
        currentView="sha256"
        onSelectRoom={jest.fn()}
        onReturnToFoyer={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /toggle 2d museum floorplan map/i }));
    const dialog = screen.getByRole('dialog', { name: /interactive museum floorplan map/i });
    const activeRing = dialog.querySelector('circle[r="13"]');
    expect(activeRing).toBeInTheDocument();
    expect(activeRing).toHaveAttribute('pointer-events', 'none');
  });

  it('allows keyboard navigation and activation of 2D floorplan interactive room markers', () => {
    const handleSelectRoom = jest.fn();
    render(
      <MuseumHUD
        currentView="atrium"
        onSelectRoom={handleSelectRoom}
        onReturnToFoyer={jest.fn()}
      />
    );

    // Open map
    const toggleMapButton = screen.getByRole('button', { name: /toggle 2d museum floorplan map/i });
    fireEvent.click(toggleMapButton);

    // Find exhibit room marker button
    const caesarMarker = screen.getByRole('button', { name: /navigate to exhibit caesar cipher/i });
    expect(caesarMarker).toBeInTheDocument();
    expect(caesarMarker).toHaveAttribute('tabindex', '0');

    // Trigger Enter key press on room marker
    fireEvent.keyDown(caesarMarker, { key: 'Enter', code: 'Enter' });
    expect(handleSelectRoom).toHaveBeenCalledWith('caesar');
  });

  it('renders WorkbenchPanel with accessible label input association and aria-live output region', () => {
    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    // Verify textarea is accessible via label
    const inputArea = screen.getByLabelText(/plaintext input/i);
    expect(inputArea).toBeInTheDocument();
    expect(inputArea.tagName).toBe('TEXTAREA');
    expect(inputArea).toHaveAttribute('id', `input-text-${sampleExhibit.id}`);

    // Verify output container has aria-live="polite"
    const outputContainer = screen.getByTestId(`output-text-${sampleExhibit.id}`);
    expect(outputContainer).toHaveAttribute('aria-live', 'polite');
    expect(outputContainer).toHaveAttribute('aria-atomic', 'true');
  });

  it('renders AudioSystem toggle button with accessible aria-label, aria-pressed, and focus styles', () => {
    render(<AudioSystem currentView="atrium" />);

    const audioButton = screen.getByRole('button', { name: /unmute spatial audio/i });
    expect(audioButton).toBeInTheDocument();
    expect(audioButton).toHaveAttribute('aria-pressed', 'false');
    expect(audioButton.className).toContain('focus-visible:ring-2');

    fireEvent.click(audioButton);

    const unmutedButton = screen.getByRole('button', { name: /mute spatial audio/i });
    expect(unmutedButton).toBeInTheDocument();
    expect(unmutedButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders WorkbenchPanel input character counter and clear button action', () => {
    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    const inputArea = screen.getByLabelText(/plaintext input/i);
    expect(screen.getByText('18 chars')).toBeInTheDocument();

    const clearBtn = screen.getByRole('button', { name: /clear input text/i });
    expect(clearBtn).toBeInTheDocument();
    expect(clearBtn.className).toContain('focus-visible:ring-2');

    fireEvent.click(clearBtn);

    expect(inputArea).toHaveValue('');
    expect(screen.getByText('0 chars')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /clear input text/i })).not.toBeInTheDocument();
  });

  it('renders WorkbenchPanel parameter inputs with accessible labels and ARIA attributes', () => {
    // Test Caesar exhibit shift parameter input label association
    const caesarExhibit = MUSEUM_EXHIBITS.find((e) => e.id === 'caesar') || sampleExhibit;
    render(<WorkbenchPanel exhibit={caesarExhibit} />);

    const shiftInput = screen.getByLabelText(/shift value/i);
    expect(shiftInput).toBeInTheDocument();
    expect(shiftInput).toHaveAttribute('id', `param-shift-${caesarExhibit.id}`);
  });

  it('renders ApiStatusDot with accessible role="status" and aria-label without passive tabIndex', () => {
    render(<ApiStatusDot />);

    const statusWidget = screen.getByRole('status');
    expect(statusWidget).toBeInTheDocument();
    expect(statusWidget).not.toHaveAttribute('tabindex');
    expect(statusWidget).toHaveAttribute('aria-label');
  });

  it('renders StatueCuratorialDrawer with aria-modal="true" and supports Escape key dismissal', () => {
    const handleClose = jest.fn();
    const diffieHellman = MUSEUM_STATUES.find((s) => s.id === 'statue-diffie-hellman')!;
    render(<StatueCuratorialDrawer statue={diffieHellman} onClose={handleClose} />);

    const dialog = screen.getByRole('dialog', { name: `Statue details for ${diffieHellman.name}` });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders StatueCuratorialDrawer tab switchers with accessible tab roles, aria-selected, and focus styles', () => {
    const diffieHellman = MUSEUM_STATUES.find((s) => s.id === 'statue-diffie-hellman')!;
    render(<StatueCuratorialDrawer statue={diffieHellman} onClose={jest.fn()} />);

    // Verify main tablist
    const mainTabList = screen.getByRole('tablist', { name: /statue details view mode/i });
    expect(mainTabList).toBeInTheDocument();

    const curationTab = screen.getByRole('tab', { name: /historical curation/i });
    const labTab = screen.getByRole('tab', { name: /interactive pioneer lab/i });

    expect(curationTab).toHaveAttribute('aria-selected', 'true');
    expect(labTab).toHaveAttribute('aria-selected', 'false');
    expect(curationTab.className).toContain('focus-visible:ring-2');
    expect(labTab.className).toContain('focus-visible:ring-2');

    // Switch to Pioneer Lab
    fireEvent.click(labTab);
    expect(curationTab).toHaveAttribute('aria-selected', 'false');
    expect(labTab).toHaveAttribute('aria-selected', 'true');

    // Verify sub-tablist for Key exchange concept explanation
    const subTabList = screen.getByRole('tablist', { name: /key exchange concept explanation/i });
    expect(subTabList).toBeInTheDocument();

    const dhMathTab = screen.getByRole('tab', { name: /diffie-hellman math/i });
    const merklePuzzleTab = screen.getByRole('tab', { name: /ralph merkle's puzzles/i });

    expect(dhMathTab).toHaveAttribute('aria-selected', 'true');
    expect(merklePuzzleTab).toHaveAttribute('aria-selected', 'false');
    expect(dhMathTab.className).toContain('focus-visible:ring-2');
    expect(merklePuzzleTab.className).toContain('focus-visible:ring-2');

    // Switch sub-tab
    fireEvent.click(merklePuzzleTab);
    expect(dhMathTab).toHaveAttribute('aria-selected', 'false');
    expect(merklePuzzleTab).toHaveAttribute('aria-selected', 'true');
  });

  it('renders RSA parameter inputs and keygen button with accessible labels and focus styles', () => {
    const rsaExhibit = MUSEUM_EXHIBITS.find((e) => e.id === 'rsa')!;
    render(<WorkbenchPanel exhibit={rsaExhibit} />);

    const pInput = screen.getByLabelText(/rsa prime p/i);
    const qInput = screen.getByLabelText(/rsa prime q/i);
    const eInput = screen.getByLabelText(/rsa public exponent e/i);
    const keygenBtn = screen.getByRole('button', { name: /generate rsa keypair/i });

    expect(pInput).toBeInTheDocument();
    expect(qInput).toBeInTheDocument();
    expect(eInput).toBeInTheDocument();
    expect(keygenBtn).toBeInTheDocument();
    expect(keygenBtn).toHaveAttribute('data-testid', 'generate-keys-btn-rsa');
    expect(keygenBtn).not.toBeDisabled();

    expect(pInput.className).toContain('focus-visible:ring-2');
    expect(qInput.className).toContain('focus-visible:ring-2');
    expect(eInput.className).toContain('focus-visible:ring-2');
    expect(keygenBtn.className).toContain('focus-visible:ring-2');
    expect(keygenBtn.className).toContain('disabled:cursor-not-allowed');
  });

  it('renders Lorenz wheel inputs and reset button with accessible labels and focus styles', () => {
    const lorenzExhibit = MUSEUM_EXHIBITS.find((e) => e.id === 'lorenz')!;
    render(<WorkbenchPanel exhibit={lorenzExhibit} />);

    const chi1Input = screen.getByLabelText(/chi wheel 1 position/i);
    const motor1Input = screen.getByLabelText(/motor wheel 1 position/i);
    const psi1Input = screen.getByLabelText(/psi wheel 1 position/i);
    const resetBtn = screen.getByRole('button', { name: /reset all lorenz wheel positions to zero/i });

    expect(chi1Input).toBeInTheDocument();
    expect(motor1Input).toBeInTheDocument();
    expect(psi1Input).toBeInTheDocument();
    expect(resetBtn).toBeInTheDocument();

    expect(chi1Input.className).toContain('focus-visible:ring-2');
    expect(resetBtn.className).toContain('focus-visible:ring-2');
  });

  it('renders WorkbenchPanel copy button with accessible mode-specific tooltip and aria-label', async () => {
    // Mock navigator.clipboard.writeText
    Object.assign(navigator, {
      clipboard: {
        writeText: jest.fn().mockImplementation(() => Promise.resolve()),
      },
    });

    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    // Trigger encryption execution by rendering component state with mock output or simulate output
    const inputArea = screen.getByLabelText(/plaintext input/i);
    fireEvent.change(inputArea, { target: { value: 'TEST PLAINTEXT' } });

    // Execute button to trigger output
    const executeBtn = screen.getByRole('button', { name: /execute encrypt/i });

    // Mock global fetch for API response
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ciphertext: 'KHOOR' }),
      })
    ) as jest.Mock;

    await React.act(async () => {
      fireEvent.click(executeBtn);
    });

    // Wait for output copy button to render
    const copyButton = await screen.findByRole('button', { name: /copy ciphertext result to clipboard/i });
    expect(copyButton).toBeInTheDocument();
    expect(copyButton).toHaveAttribute('title', 'Copy ciphertext result to clipboard');

    // Click copy button inside act to handle setCopied state update
    await React.act(async () => {
      fireEvent.click(copyButton);
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('KHOOR');

    // Verify screen-reader live status element updates with polite feedback
    const liveStatus = screen.getByRole('status');
    expect(liveStatus).toHaveTextContent('Copied ciphertext to clipboard');
  });

  it('renders StatueCuratorialDrawer Pioneer Lab controls with accessible labels, ARIA attributes, and focus styles', () => {
    const kindiStatue = MUSEUM_STATUES.find((s) => s.id === 'statue-alkindi')!;
    render(<StatueCuratorialDrawer statue={kindiStatue} onClose={jest.fn()} />);

    // Switch to Pioneer Lab tab
    const labTab = screen.getByRole('tab', { name: /interactive pioneer lab/i });
    fireEvent.click(labTab);

    // Al-Kindi Lab inputs
    const kindiTextarea = screen.getByLabelText(/ciphertext sample/i);
    expect(kindiTextarea).toBeInTheDocument();
    expect(kindiTextarea).toHaveAttribute('id', 'kindi-ciphertext-input');
    expect(kindiTextarea.className).toContain('focus-visible:ring-2');

    const kindiShiftInput = screen.getByLabelText(/test caesar shift key/i);
    expect(kindiShiftInput).toBeInTheDocument();
    expect(kindiShiftInput).toHaveAttribute('id', 'kindi-shift-input');
    expect(kindiShiftInput.className).toContain('focus-visible:ring-2');

    const presetShiftBtn = screen.getByRole('button', { name: /set caesar shift key to default value of 3/i });
    expect(presetShiftBtn).toBeInTheDocument();
    expect(presetShiftBtn.className).toContain('focus-visible:ring-2');
  });

  it('renders MuseumCanvas lobby statue buttons and inspect buttons with focus-visible focus ring styles', () => {
    render(<MuseumCanvas />);

    // Verify monument button focus-visible styling
    const alKindiMonumentBtn = screen.getByRole('button', { name: /al-kindi/i });
    expect(alKindiMonumentBtn).toBeInTheDocument();
    expect(alKindiMonumentBtn.className).toContain('focus-visible:ring-2');
    expect(alKindiMonumentBtn.className).toContain('focus-visible:ring-archive-prussian');
  });

  it('renders Enigma rotor selectors with accessible group role, aria-labelledby, and assigned IDs', () => {
    const enigmaExhibit = MUSEUM_EXHIBITS.find((e) => e.id === 'enigma')!;
    render(<WorkbenchPanel exhibit={enigmaExhibit} />);

    const rotorGroup = screen.getByRole('group', { name: /rotors \(select i - viii\):/i });
    expect(rotorGroup).toBeInTheDocument();
    expect(rotorGroup).toHaveAttribute('aria-labelledby', `param-rotors-label-${enigmaExhibit.id}`);

    const rotor1 = screen.getByRole('combobox', { name: /enigma rotor 1/i });
    const rotor2 = screen.getByRole('combobox', { name: /enigma rotor 2/i });
    const rotor3 = screen.getByRole('combobox', { name: /enigma rotor 3/i });

    expect(rotor1).toBeInTheDocument();
    expect(rotor2).toBeInTheDocument();
    expect(rotor3).toBeInTheDocument();

    expect(rotor1).toHaveAttribute('id', `param-rotor-0-${enigmaExhibit.id}`);
    expect(rotor2).toHaveAttribute('id', `param-rotor-1-${enigmaExhibit.id}`);
    expect(rotor3).toHaveAttribute('id', `param-rotor-2-${enigmaExhibit.id}`);
  });

  it('renders WorkbenchPanel swap button with accessible title/aria-label and swaps output into input while toggling mode', async () => {
    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    const executeBtn = screen.getByRole('button', { name: /execute encrypt/i });

    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ciphertext: 'KHOOR' }),
      })
    ) as jest.Mock;

    await React.act(async () => {
      fireEvent.click(executeBtn);
    });

    const swapButton = await screen.findByRole('button', { name: /swap output/i });
    expect(swapButton).toBeInTheDocument();
    expect(swapButton.className).toContain('focus-visible:ring-2');

    await React.act(async () => {
      fireEvent.click(swapButton);
    });

    // Check that input text is now "KHOOR" and input label is CIPHERTEXT INPUT (since mode switched to decrypt)
    const inputArea = screen.getByLabelText(/ciphertext input/i);
    expect(inputArea).toHaveValue('KHOOR');

    // Output should be cleared
    const outputContainer = screen.getByTestId(`output-text-${sampleExhibit.id}`);
    expect(outputContainer).toHaveTextContent('Result will appear here...');
  });

  it('renders WorkbenchPanel error banner with accessible role="alert" and aria-live="assertive"', async () => {
    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    // Mock failed fetch response
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ detail: 'Invalid parameters provided' }),
      })
    ) as jest.Mock;

    const executeBtn = screen.getByRole('button', { name: /execute encrypt/i });

    await React.act(async () => {
      fireEvent.click(executeBtn);
    });

    const alertBanner = await screen.findByRole('alert');
    expect(alertBanner).toBeInTheDocument();
    expect(alertBanner).toHaveAttribute('aria-live', 'assertive');
    expect(alertBanner).toHaveTextContent('Invalid parameters provided');
  });

  it('supports guided historical tour navigation, direct stop jumping, Escape dismissal, and collapsible curatorial plaque with C shortcut', () => {
    render(<MuseumCanvas />);

    // Start guided tour from Rotunda button
    const startTourBtn = screen.getByRole('button', { name: /begin chronological tour/i });
    fireEvent.click(startTourBtn);

    const tourRegion = screen.getByRole('region', { name: /guided historical tour/i });
    expect(tourRegion).toBeInTheDocument();
    expect(screen.getByText(/The Spartan Ephor Scytale/i)).toBeInTheDocument();

    // Verify tour stop indicator nav and direct step jump
    const tourNav = screen.getByRole('navigation', { name: /tour stops/i });
    expect(tourNav).toBeInTheDocument();

    const stop1Btn = screen.getByRole('button', { name: /jump to stop 1: the spartan ephor scytale/i });
    const stop2Btn = screen.getByRole('button', { name: /jump to stop 2: polybius fire-beacon coordinates/i });
    const stop10Btn = screen.getByRole('button', { name: /jump to stop 10: the rijndael 4×4 state lattice/i });

    expect(stop1Btn).toHaveAttribute('aria-current', 'step');
    expect(stop2Btn).not.toHaveAttribute('aria-current');
    expect(stop1Btn.className).toContain('focus-visible:ring-2');

    // Click stop 10 button directly to jump to the final era
    fireEvent.click(stop10Btn);
    expect(stop10Btn).toHaveAttribute('aria-current', 'step');
    expect(stop1Btn).not.toHaveAttribute('aria-current');
    expect(screen.getByText(/The Rijndael 4×4 State Lattice/i)).toBeInTheDocument();

    // Verify Escape key dismisses the guided tour
    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByRole('region', { name: /guided historical tour/i })).not.toBeInTheDocument();

    // Restart tour to verify End tour button and Advance button
    fireEvent.click(screen.getByRole('button', { name: /toggle guided historical tour/i }));
    expect(screen.getByRole('region', { name: /guided historical tour/i })).toBeInTheDocument();

    // Advance to stop 2 (Polybius)
    const nextBtn = screen.getByRole('button', { name: /next tour stop/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText(/Polybius Fire-Beacon Coordinates/i)).toBeInTheDocument();

    // End tour via close button
    const endTourBtn = screen.getByRole('button', { name: /end guided historical tour/i });
    expect(endTourBtn).toHaveAttribute('title', 'End guided tour [Esc]');
    fireEvent.click(endTourBtn);
    expect(screen.queryByRole('region', { name: /guided historical tour/i })).not.toBeInTheDocument();

    // Verify collapsible curatorial plaque inside exhibit chamber
    const collapseBtn = screen.getByRole('button', { name: /collapse curatorial plaque/i });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(collapseBtn);

    const expandBtn = screen.getByRole('button', { name: /expand curatorial plaque/i });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');

    // Verify 'c' keyboard shortcut expands plaque, but is ignored inside textarea
    const inputArea = screen.getByLabelText(/plaintext input/i);
    inputArea.focus();
    fireEvent.keyDown(inputArea, { key: 'c', code: 'KeyC' });
    expect(screen.getByRole('button', { name: /expand curatorial plaque/i })).toBeInTheDocument();

    inputArea.blur();
    fireEvent.keyDown(window, { key: 'c', code: 'KeyC' });
    expect(screen.getByRole('button', { name: /collapse curatorial plaque/i })).toBeInTheDocument();
  });

  it('renders Curatorial Exhibition Panel with accessible close button and can toggle collapsed notes view', () => {
    render(<MuseumCanvas />);

    // Open map and navigate to Caesar exhibit
    const toggleMapButton = screen.getByRole('button', { name: /toggle 2d museum floorplan map/i });
    fireEvent.click(toggleMapButton);

    const caesarMarker = screen.getByRole('button', { name: /navigate to exhibit caesar cipher/i });
    fireEvent.click(caesarMarker);

    // Curatorial overview should be visible with close button
    expect(screen.getByText(/curatorial overview/i)).toBeInTheDocument();
    const closeBtn = screen.getByRole('button', { name: /close curatorial exhibition panel/i });
    expect(closeBtn).toBeInTheDocument();
    expect(closeBtn.className).toContain('focus-visible:ring-2');

    // Click close button
    fireEvent.click(closeBtn);

    // Curatorial overview content should now be hidden
    expect(screen.queryByText(/curatorial overview/i)).not.toBeInTheDocument();

    // Collapsed toggle button should be visible
    const showBtn = screen.getByRole('button', { name: /show curatorial exhibition panel/i });
    expect(showBtn).toBeInTheDocument();
    expect(showBtn.className).toContain('focus-visible:ring-2');

    // Click show button to restore panel
    fireEvent.click(showBtn);
    expect(screen.getByText(/curatorial overview/i)).toBeInTheDocument();
  });

  it('triggers cipher execution via Ctrl+Enter or Cmd+Enter keyboard shortcut in WorkbenchPanel textarea', async () => {
    render(<WorkbenchPanel exhibit={sampleExhibit} />);

    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ciphertext: 'KEYBOARD_SHORTCUT_SUCCESS' }),
      })
    ) as jest.Mock;

    const inputArea = screen.getByLabelText(/plaintext input/i);
    const executeBtn = screen.getByRole('button', { name: /execute encrypt/i });

    // Verify button has shortcut indicator badge and accessible title/aria-label
    expect(screen.getByText('[Ctrl+↵]')).toBeInTheDocument();
    expect(executeBtn).toHaveAttribute('title', 'Execute encrypt (Ctrl+Enter)');
    expect(executeBtn).toHaveAttribute('aria-label', expect.stringContaining('Ctrl+Enter or Cmd+Enter'));

    // Trigger Ctrl+Enter on textarea
    await React.act(async () => {
      fireEvent.keyDown(inputArea, { key: 'Enter', ctrlKey: true });
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('KEYBOARD_SHORTCUT_SUCCESS')).toBeInTheDocument();

    // Trigger Meta+Enter (Cmd+Enter on macOS) on textarea
    await React.act(async () => {
      fireEvent.keyDown(inputArea, { key: 'Enter', metaKey: true });
    });

    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
