import { Component } from '@angular/core';
import { OrangeIdAuthComponent } from '../../orange-id-auth.component';

@Component({
    selector: 'orange-id-env-example',
    templateUrl: './environment-variable-example.component.html',
    imports: [OrangeIdAuthComponent],
    standalone: true
})
export class OrangeIdEnvironmentVariableExampleComponent {
    
    onAuthStarted(): void {
        console.log('Authentication started');
    }

    onAuthSuccess(): void {
        console.log('Authentication successful');
    }

    onAuthError(error: any): void {
        console.error('Authentication error:', error);
    }
}
